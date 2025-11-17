"use client"
import React, { useState } from 'react';
import { Upload, Mail, CheckCircle, XCircle, Loader2, Shield, ChevronDown, ChevronUp, AlertCircle, Search, ArrowRight, Activity } from 'lucide-react';
import axios from 'axios';

export default function VerifyPage() {
    const [email, setEmail] = useState("");
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [filePreview, setFilePreview] = useState(null);
    const [showExplanation, setShowExplanation] = useState(false);
    const [emailError, setEmailError] = useState("");
    const [fileError, setFileError] = useState("");

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const files = e.dataTransfer.files;
        if (files && files[0]) {
            handleFileSelect(files[0]);
        }
    };

    const validateFile = (selectedFile) => {
        setFileError("");

        if (!selectedFile) {
            setFileError("Please select a file");
            return false;
        }

        if (!selectedFile.type.startsWith('image/')) {
            setFileError("Please select an image file (PNG, JPG, etc.)");
            return false;
        }

        // Check file size (max 10MB)
        if (selectedFile.size > 10 * 1024 * 1024) {
            setFileError("File size must be less than 10MB");
            return false;
        }

        return true;
    };

    const handleFileSelect = (selectedFile) => {
        if (validateFile(selectedFile)) {
            setFile(selectedFile);

            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => setFilePreview(e.target.result);
            reader.onerror = () => setFileError("Error reading file");
            reader.readAsDataURL(selectedFile);
        }
    };

    const validateEmail = (email) => {
        setEmailError("");

        if (!email) {
            setEmailError("Email address is required");
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setEmailError("Please enter a valid email address");
            return false;
        }

        return true;
    };

    async function handleVerify(e) {
        e.preventDefault();
        setResult(null);

        // Validate inputs
        const isEmailValid = validateEmail(email.trim());
        const isFileValid = validateFile(file);

        if (!isEmailValid || !isFileValid) {
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("userEmail", email.trim().toLowerCase());

            const response = await axios.post("/api/verify-signature", formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                timeout: 30000, // 30 second timeout
                validateStatus: function (status) {
                    // Accept any status code for processing, handle errors based on response data
                    return status < 500; // Only reject 5xx server errors
                }
            });

            const data = response.data;

            if (data.success && data.decision === "verified") {
                setResult({
                    ok: true,
                    message: data.message || `Signature Verified! Similarity: ${data.similarity}% (threshold: ${data.thresholdPercent}%)`,
                    explain: data.explain,
                    similarity: data.similarity,
                    threshold: data.thresholdPercent,
                    samplesCompared: data.samplesCompared
                });
            } else if (!data.success && data.decision === "rejected") {
                setResult({
                    ok: false,
                    message: data.message || `Signature Not Verified. Similarity: ${data.similarity}% (threshold: ${data.thresholdPercent}%)`,
                    explain: data.explain,
                    similarity: data.similarity,
                    threshold: data.thresholdPercent,
                    samplesCompared: data.samplesCompared
                });
            } else {
                // Handle other cases (like processing errors)
                setResult({
                    ok: false,
                    message: data.message || "Unable to process signature verification"
                });
            }
        } catch (err) {
            console.error("Verification error:", err);
            let errorMessage = "An error occurred during verification";

            if (err.code === 'ECONNABORTED') {
                errorMessage = "Request timeout. Please try again.";
            } else if (err.response?.status === 404) {
                errorMessage = err.response.data?.message || "No signature samples found for this email address. Please register first.";
            } else if (err.response?.status === 400) {
                errorMessage = err.response.data?.message || "Invalid request. Please check your inputs.";
            } else if (err.response?.status >= 500) {
                errorMessage = err.response.data?.message || "Server error. Please try again later.";
            } else if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.message && !err.message.includes('status code')) {
                errorMessage = err.message;
            }

            setResult({ ok: false, message: errorMessage });
        } finally {
            setLoading(false);
        }
    }

    const getSimilarityColor = (similarity, threshold) => {
        if (!similarity) return 'text-gray-400';
        const sim = parseFloat(similarity);
        const thresh = parseFloat(threshold);
        if (sim >= thresh) return 'text-green-400';
        if (sim >= thresh * 0.8) return 'text-yellow-400';
        return 'text-red-400';
    };

    return (
        <div className="min-h-screen bg-gray-950 relative overflow-hidden">
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-400/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-orange-400/5 rounded-full blur-3xl" />

            <div className="relative py-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center justify-center mb-6">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-orange-400 rounded-2xl blur opacity-50" />
                                <div className="relative bg-gradient-to-r from-amber-400 to-orange-400 p-4 rounded-2xl">
                                    <Search className="w-10 h-10 text-gray-950" />
                                </div>
                            </div>
                        </div>
                        <h1 className="text-5xl sm:text-6xl font-extralight text-white mb-4 tracking-tight">
                            Verify Your
                            <span className="font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent"> Signature</span>
                        </h1>
                        <p className="text-lg text-gray-400 max-w-3xl mx-auto font-light leading-relaxed">
                            Upload a signature to instantly verify its authenticity against registered samples using advanced AI algorithms.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2">
                            <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl border border-gray-800 p-8 lg:p-10">
                                <form onSubmit={handleVerify} className="space-y-8">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-3">
                                            <Mail className="w-4 h-4 inline mr-2 text-amber-400" />
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                if (emailError) setEmailError("");
                                            }}
                                            placeholder="user@example.com"
                                            className={`w-full px-5 py-4 text-white bg-gray-950/50 border rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all hover:border-gray-700 placeholder-gray-600 ${emailError ? 'border-red-500/50 bg-red-500/5' : 'border-gray-800'
                                                }`}
                                            required
                                        />
                                        {emailError && (
                                            <p className="mt-2 text-sm text-red-400 flex items-center">
                                                <AlertCircle className="w-4 h-4 mr-1" />
                                                {emailError}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-3">
                                            <Upload className="w-4 h-4 inline mr-2 text-amber-400" />
                                            Signature to Verify
                                        </label>

                                        <div
                                            className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${dragActive ? 'border-amber-400 bg-amber-400/5 scale-[1.02]' :
                                                    file ? 'border-green-500 bg-green-500/5' :
                                                        fileError ? 'border-red-500/50 bg-red-500/5' :
                                                            'border-gray-800 hover:border-gray-700 hover:bg-gray-900/30'
                                                }`}
                                            onDragEnter={handleDrag}
                                            onDragLeave={handleDrag}
                                            onDragOver={handleDrag}
                                            onDrop={handleDrop}
                                        >
                                            {filePreview ? (
                                                <div className="space-y-6">
                                                    <div className="bg-gray-950 p-4 rounded-2xl border border-gray-800 inline-block">
                                                        <img src={filePreview} alt="Preview" className="max-h-48 max-w-72 mx-auto rounded-lg" />
                                                    </div>
                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-center space-x-2 text-green-400">
                                                            <CheckCircle className="w-5 h-5" />
                                                            <p className="font-medium text-white">{file.name}</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setFile(null);
                                                                setFilePreview(null);
                                                                setFileError("");
                                                            }}
                                                            className="text-sm text-red-400 hover:text-red-300 font-medium transition-colors"
                                                        >
                                                            Remove file
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div>
                                                    <div className="bg-gradient-to-r from-amber-400/10 to-orange-400/10 p-4 rounded-2xl w-fit mx-auto mb-6 border border-amber-400/20">
                                                        <Search className="w-12 h-12 text-amber-400 mx-auto" />
                                                    </div>
                                                    <p className="text-xl font-medium text-white mb-2">Upload Signature to Verify</p>
                                                    <p className="text-gray-400 mb-6 max-w-md mx-auto text-sm font-light">
                                                        Drag & drop your signature image here, or click to browse files
                                                    </p>
                                                    <div className="flex items-center justify-center space-x-3 text-sm text-gray-500">
                                                        <span>JPG, PNG, GIF</span>
                                                        <span>•</span>
                                                        <span>Max 10MB</span>
                                                    </div>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) => handleFileSelect(e.target.files?.[0])}
                                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                        required
                                                    />
                                                </div>
                                            )}
                                        </div>
                                        {fileError && (
                                            <p className="mt-2 text-sm text-red-400 flex items-center">
                                                <AlertCircle className="w-4 h-4 mr-1" />
                                                {fileError}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading || !email.trim() || !file}
                                        className={`group w-full py-4 px-8 rounded-xl font-semibold text-base transition-all duration-300 ${loading || !email.trim() || !file ? 'bg-gray-800 cursor-not-allowed' :
                                                'bg-gradient-to-r from-amber-400 to-orange-400 hover:shadow-lg hover:shadow-amber-400/30 hover:scale-105'
                                            } text-gray-950`}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                                                Verifying Signature...
                                            </>
                                        ) : (
                                            <>
                                                <Shield className="w-5 h-5 inline mr-2" />
                                                Verify Signature
                                                <ArrowRight className="w-5 h-5 inline ml-2 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                </form>

                                {result && (
                                    <div className={`mt-8 p-6 rounded-2xl border ${result.ok ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'
                                        }`}>
                                        <div className="flex items-start space-x-3">
                                            {result.ok ?
                                                <CheckCircle className="w-6 h-6 mt-0.5 flex-shrink-0 text-green-400" /> :
                                                <XCircle className="w-6 h-6 mt-0.5 flex-shrink-0 text-red-400" />
                                            }
                                            <div className="flex-grow">
                                                <div className="flex items-center justify-between mb-2">
                                                    <p className="font-semibold text-lg text-white">
                                                        {result.ok ? 'Signature Verified!' : 'Signature Rejected'}
                                                    </p>
                                                    {result.similarity && (
                                                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${result.ok ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                                                            }`}>
                                                            {result.similarity}% match
                                                        </div>
                                                    )}
                                                </div>
                                                <p className={`text-sm mb-4 ${result.ok ? 'text-green-400' : 'text-red-400'}`}>
                                                    {result.message}
                                                </p>

                                                {result.samplesCompared && (
                                                    <p className="text-xs text-gray-400 mb-4">
                                                        Compared against {result.samplesCompared} registered sample{result.samplesCompared > 1 ? 's' : ''}
                                                    </p>
                                                )}

                                                {result.similarity !== undefined && result.threshold !== undefined && (
                                                    <div className="mb-4">
                                                        <div className="flex justify-between text-xs text-gray-400 mb-2">
                                                            <span>Similarity Score: {result.similarity}%</span>
                                                            <span>Required: {result.threshold}%</span>
                                                        </div>
                                                        <div className="w-full bg-gray-800 rounded-full h-3 relative overflow-hidden">
                                                            <div
                                                                className={`h-3 rounded-full transition-all duration-500 ${result.ok ? 'bg-gradient-to-r from-green-500 to-emerald-400' : 'bg-gradient-to-r from-red-500 to-orange-400'
                                                                    }`}
                                                                style={{ width: `${Math.min(result.similarity, 100)}%` }}
                                                            ></div>
                                                            <div
                                                                className="absolute top-0 h-3 w-0.5 bg-white/50"
                                                                style={{ left: `${result.threshold}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                )}

                                                {result.explain && (
                                                    <div className="border-t border-gray-700 pt-4">
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowExplanation(!showExplanation)}
                                                            className="flex items-center text-sm font-medium text-gray-300 hover:text-white transition-colors"
                                                        >
                                                            <Activity className="w-4 h-4 mr-2" />
                                                            Technical Details
                                                            {showExplanation ?
                                                                <ChevronUp className="w-4 h-4 ml-1" /> :
                                                                <ChevronDown className="w-4 h-4 ml-1" />
                                                            }
                                                        </button>

                                                        {showExplanation && (
                                                            <div className="mt-4 space-y-3 text-sm">
                                                                <div className="grid grid-cols-2 gap-4">
                                                                    <div className="bg-gray-950/50 p-3 rounded-lg border border-gray-800">
                                                                        <div className="flex justify-between items-center">
                                                                            <span className="text-gray-400">16×16 BlockHash</span>
                                                                            <span className={`font-bold ${getSimilarityColor(result.explain.sim16, result.threshold)}`}>
                                                                                {result.explain.sim16}%
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="bg-gray-950/50 p-3 rounded-lg border border-gray-800">
                                                                        <div className="flex justify-between items-center">
                                                                            <span className="text-gray-400">8×8 BlockHash</span>
                                                                            <span className={`font-bold ${getSimilarityColor(result.explain.sim8, result.threshold)}`}>
                                                                                {result.explain.sim8}%
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="bg-gray-950/50 p-3 rounded-lg border border-gray-800">
                                                                        <div className="flex justify-between items-center">
                                                                            <span className="text-gray-400">dHash</span>
                                                                            <span className={`font-bold ${getSimilarityColor(result.explain.simD, result.threshold)}`}>
                                                                                {result.explain.simD}%
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="bg-gray-950/50 p-3 rounded-lg border border-gray-800">
                                                                        <div className="flex justify-between items-center">
                                                                            <span className="text-gray-400">Feature Cosine</span>
                                                                            <span className={`font-bold ${getSimilarityColor(result.explain.fSim, result.threshold)}`}>
                                                                                {result.explain.fSim}%
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="text-xs text-gray-400 p-3 bg-gray-950/50 rounded-lg border border-gray-800">
                                                                    The system uses multiple algorithms including perceptual hashing and feature matching to analyze signature similarity for accurate verification.
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-6 hover:border-amber-400/30 transition-all duration-300">
                                <div className="flex items-center space-x-3 mb-4">
                                    <div className="bg-gradient-to-r from-amber-400/20 to-orange-400/20 p-2 rounded-lg border border-amber-400/30">
                                        <Activity className="w-5 h-5 text-amber-400" />
                                    </div>
                                    <h3 className="font-semibold text-white">How It Works</h3>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-amber-400/20 text-amber-400 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold flex-shrink-0 border border-amber-400/30">1</div>
                                        <p className="text-sm text-gray-400 font-light pt-1">Image preprocessing and normalization</p>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-amber-400/20 text-amber-400 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold flex-shrink-0 border border-amber-400/30">2</div>
                                        <p className="text-sm text-gray-400 font-light pt-1">Multi-algorithm feature comparison</p>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-amber-400/20 text-amber-400 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold flex-shrink-0 border border-amber-400/30">3</div>
                                        <p className="text-sm text-gray-400 font-light pt-1">Similarity scoring with threshold check</p>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-green-500/20 text-green-400 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold flex-shrink-0 border border-green-400/30">✓</div>
                                        <p className="text-sm text-gray-400 font-light pt-1">Instant verification result!</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-6 hover:border-amber-400/30 transition-all duration-300">
                                <div className="flex items-center space-x-3 mb-4">
                                    <div className="bg-gradient-to-r from-amber-400 to-orange-400 p-2 rounded-lg">
                                        <Shield className="w-5 h-5 text-gray-950" />
                                    </div>
                                    <h3 className="font-semibold text-white">Verification Tips</h3>
                                </div>
                                <ul className="space-y-3 text-sm text-gray-400 font-light">
                                    <li className="flex items-start space-x-2">
                                        <span className="text-amber-400 font-bold mt-1">•</span>
                                        <span>Use clear, high-quality signature images</span>
                                    </li>
                                    <li className="flex items-start space-x-2">
                                        <span className="text-amber-400 font-bold mt-1">•</span>
                                        <span>Ensure consistent lighting and contrast</span>
                                    </li>
                                    <li className="flex items-start space-x-2">
                                        <span className="text-amber-400 font-bold mt-1">•</span>
                                        <span>Avoid partial or cropped signatures</span>
                                    </li>
                                    <li className="flex items-start space-x-2">
                                        <span className="text-amber-400 font-bold mt-1">•</span>
                                        <span>Match must exceed 75% similarity threshold</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl border border-amber-500/30 p-6">
                                <div className="flex items-start space-x-3">
                                    <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <h3 className="font-semibold text-white mb-2">Need Help?</h3>
                                        <p className="text-sm text-gray-400 font-light">
                                            If verification fails unexpectedly, try registering 3-5 signature samples or contact support to adjust the similarity threshold.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}