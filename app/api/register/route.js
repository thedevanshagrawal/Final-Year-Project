import { NextResponse } from "next/server";
import { connectDB } from "@/db/connectDB";
import { preprocessAndDescribe } from "@/lib/image";
import { encryptBuffer } from "@/lib/crypto";
import Signature from "@/models/Signature";

const MAX_SAMPLES_PER_USER = parseInt(process.env.SIGNATURE_MAX_SAMPLES || "5", 10);

export async function POST(request) {
    try {
        await connectDB();

        const form = await request.formData();
        const file = form.get("file");
        const userEmail = (form.get("userEmail") || "").trim().toLowerCase();

        if (!file || !userEmail) {
            return NextResponse.json({ success: false, message: "Missing fields" }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        // preprocess + hashes + features
        const { binPngBuffer, hashes, features } = await preprocessAndDescribe(buffer);

        // encrypt binarized PNG (store encrypted)
        const encryptedImage = encryptBuffer(binPngBuffer);

        // upsert user
        let user = await Signature.findOne({ userEmail });
        const sample = { hashes, features, encryptedImage };

        if (!user) {
            user = await Signature.create({ userEmail, samples: [sample] });
        } else {
            // push & keep last N samples (FIFO)
            user.samples.push(sample);
            if (user.samples.length > MAX_SAMPLES_PER_USER) {
                user.samples = user.samples.slice(-MAX_SAMPLES_PER_USER);
            }
            await user.save();
        }

        

        return NextResponse.json({ success: true, message: "Signature registered ✅" });
    } catch (err) {
        console.error("Register Error:", err);
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
    }
}
