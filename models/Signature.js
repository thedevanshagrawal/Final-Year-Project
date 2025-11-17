import mongoose from "mongoose";

const HashSchema = new mongoose.Schema({
    bmvb16: { type: String, required: true }, // 16x16 blockhash (256-bit string)
    bmvb8: { type: String, required: true }, // 8x8  blockhash (64-bit string)
    dhash: { type: String, required: true }, // 64-bit
}, { _id: false });

const FeatureSchema = new mongoose.Schema({
    width: Number,
    height: Number,
    aspect: Number,         // width/height
    blackRatio: Number,     // % black pixels after binarize (0..1)
    bboxArea: Number,       // area of tight bounding box of ink
    centroidX: Number,      // normalized [0..1]
    centroidY: Number,      // normalized [0..1]
}, { _id: false });

const EncryptedImageSchema = new mongoose.Schema({
    iv: Buffer,
    tag: Buffer,
    data: Buffer,           // encrypted PNG (binarized)
}, { _id: false });

const SignatureSampleSchema = new mongoose.Schema({
    hashes: { type: HashSchema, required: true },
    features: { type: FeatureSchema, required: true },
    encryptedImage: { type: EncryptedImageSchema, required: true },
    createdAt: { type: Date, default: Date.now }
}, { _id: false });

const SignatureSchema = new mongoose.Schema({
    userEmail: { type: String, required: true, lowercase: true, trim: true, unique: true },
    samples: { type: [SignatureSampleSchema], default: [] } // FIFO max N maintained in route
}, { timestamps: true });

export default mongoose.models.Signature || mongoose.model("Signature", SignatureSchema);
