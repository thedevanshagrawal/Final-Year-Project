import { NextResponse } from "next/server";
import { connectDB } from "@/db/connectDB";
import Signature from "@/models/Signature";
import { preprocessAndDescribe, hamming, cosineSim, toVec } from "@/lib/image";
import { logToExcel } from "@/utils/verification_log";

const THRESH_DEFAULT = 0.70; // 70% similarity (≈30% variation allowed)
const THRESH_MIN = parseFloat(process.env.SIGNATURE_MIN_ACCEPT || "0.60"); // 60%
const THRESH = Math.max(THRESH_MIN, parseFloat(process.env.SIGNATURE_ACCEPT || THRESH_DEFAULT.toString()) || THRESH_DEFAULT);

// weights for ensemble (tune as needed)
const W_BMV16 = 0.40; // strongest
const W_BMV8 = 0.20;
const W_DHASH = 0.20;
const W_FEAT = 0.20;

function bitSim(a, b) {
    if (!a || !b) return 0;
    const max = Math.max(a.length, b.length);
    if (max === 0) return 0;
    const dist = hamming(a, b);
    return Math.max(0, Math.min(1, (max - dist) / max)); // Ensure 0..1 range
}

export async function POST(request) {
    try {
        await connectDB();

        const form = await request.formData();
        const file = form.get("file");
        const userEmail = (form.get("userEmail") || "").trim().toLowerCase();

        // Enhanced validation
        if (!file || file.size === 0) {
            return NextResponse.json({
                success: false,
                message: "Please upload a valid image file"
            }, { status: 400 });
        }

        if (!userEmail || !userEmail.includes('@')) {
            return NextResponse.json({
                success: false,
                message: "Please provide a valid email address"
            }, { status: 400 });
        }

        // Check file type
        if (!file.type.startsWith('image/')) {
            return NextResponse.json({
                success: false,
                message: "Please upload an image file (PNG, JPG, etc.)"
            }, { status: 400 });
        }

        const user = await Signature.findOne({ userEmail });
        if (!user || !user.samples || user.samples.length === 0) {
            return NextResponse.json({
                success: false,
                message: "No signature samples found for this email address. Please register first."
            }, { status: 404 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        let qH, qF;
        try {
            const result = await preprocessAndDescribe(buffer);
            qH = result.hashes;
            qF = result.features;
        } catch (imageError) {
            console.error("Image processing error:", imageError);
            return NextResponse.json({
                success: false,
                message: "Unable to process the uploaded image. Please ensure it's a valid image file."
            }, { status: 400 });
        }

        // Validate extracted features
        if (!qH || !qF) {
            return NextResponse.json({
                success: false,
                message: "Unable to extract features from the image"
            }, { status: 400 });
        }

        // DSA: nearest-neighbor with ensemble similarity
        let best = {
            score: -1,
            detail: null,
            sampleIndex: -1
        };

        const qVec = toVec(qF);

        for (let i = 0; i < user.samples.length; i++) {
            const s = user.samples[i];

            // Ensure sample has required data
            if (!s.hashes || !s.features) {
                console.warn(`Sample ${i} missing required data for user ${userEmail}`);
                continue;
            }

            try {
                const sim16 = bitSim(qH.bmvb16, s.hashes.bmvb16);
                const sim8 = bitSim(qH.bmvb8, s.hashes.bmvb8);
                const simD = bitSim(qH.dhash, s.hashes.dhash);
                const fSim = cosineSim(qVec, toVec(s.features)); // 0..1

                // Validate similarity scores
                const validSim16 = isNaN(sim16) ? 0 : Math.max(0, Math.min(1, sim16));
                const validSim8 = isNaN(sim8) ? 0 : Math.max(0, Math.min(1, sim8));
                const validSimD = isNaN(simD) ? 0 : Math.max(0, Math.min(1, simD));
                const validFSim = isNaN(fSim) ? 0 : Math.max(0, Math.min(1, fSim));

                const ensemble =
                    W_BMV16 * validSim16 +
                    W_BMV8 * validSim8 +
                    W_DHASH * validSimD +
                    W_FEAT * validFSim;

                if (ensemble > best.score) {
                    best = {
                        score: ensemble,
                        sampleIndex: i,
                        detail: {
                            sim16: Math.round(validSim16 * 100 * 100) / 100,
                            sim8: Math.round(validSim8 * 100 * 100) / 100,
                            simD: Math.round(validSimD * 100 * 100) / 100,
                            fSim: Math.round(validFSim * 100 * 100) / 100,
                        }
                    };
                }
            } catch (comparisonError) {
                console.error(`Error comparing with sample ${i}:`, comparisonError);
                continue;
            }
        }

        // Check if we found any valid comparisons
        if (best.score === -1) {
            return NextResponse.json({
                success: false,
                message: "Unable to compare signatures. Please try again or contact support."
            }, { status: 500 });
        }

        const pct = Math.round(best.score * 100 * 100) / 100;
        const ok = best.score >= THRESH;

        await logToExcel({
            userEmail,
            similarity: pct,
            threshold: +(THRESH * 100).toFixed(0),
            decision: ok ? "Verified ✅" : "Rejected ❌"
        });



        return NextResponse.json({
            success: ok,
            decision: ok ? "verified" : "rejected",
            similarity: pct,
            thresholdPercent: Math.round(THRESH * 100),
            explain: best.detail,
            samplesCompared: user.samples.length,
            bestMatchIndex: best.sampleIndex,
            message: ok
                ? `Signature verified successfully with ${pct}% similarity`
                : `Signature verification failed. Similarity ${pct}% is below the required threshold of ${Math.round(THRESH * 100)}%`
        }, { status: 200 });

    } catch (err) {
        console.error("Verify Error:", err);

        // More specific error messages
        let errorMessage = "An unexpected error occurred";
        if (err.name === 'ValidationError') {
            errorMessage = "Invalid data provided";
        } else if (err.name === 'CastError') {
            errorMessage = "Database query error";
        } else if (err.message) {
            errorMessage = err.message;
        }

        return NextResponse.json({
            success: false,
            message: errorMessage
        }, { status: 500 });
    }
}