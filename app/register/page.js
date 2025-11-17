"use client"
import React, { useState } from 'react';
import { Upload, Mail, CheckCircle, XCircle, Loader2, Camera, Shield, FileSignature, Zap, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [resp, setResp] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [filePreview, setFilePreview] = useState(null);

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

    const handleFileSelect = (selectedFile) => {
        if (selectedFile && selectedFile.type.startsWith('image/')) {
            setFile(selectedFile);
            const reader = new FileReader();
            reader.onload = (e) => setFilePreview(e.target.result);
            reader.readAsDataURL(selectedFile);
        }
    };

    async function handleSubmit(e) {
        e.preventDefault();
        setResp(null);

        if (!email || !file) {
            setResp({ ok: false, message: "Please provide email and signature image." });
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setResp({ ok: false, message: "Please enter a valid email address." });
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("userEmail", email);

            const response = await fetch("/api/register", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                setResp({ ok: false, message: data?.message || data?.error || "Registration failed" });
            } else {
                setResp({ ok: true, message: data?.message || "Registered successfully" });
                setEmail("");
                setFile(null);
                setFilePreview(null);
            }
        } catch (err) {
            setResp({ ok: false, message: err.message || "Network error occurred" });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-950 relative overflow-hidden">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-400/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-400/5 rounded-full blur-3xl" />

            <div className="relative py-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center justify-center mb-6">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-orange-400 rounded-2xl blur opacity-50" />
                                <div className="relative bg-gradient-to-r from-amber-400 to-orange-400 p-4 rounded-2xl">
                                    <FileSignature className="w-10 h-10 text-gray-950" />
                                </div>
                            </div>
                        </div>
                        <h1 className="text-5xl sm:text-6xl font-extralight text-white mb-4 tracking-tight">
                            Register Your
                            <span className="font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent"> Signature</span>
                        </h1>
                        <p className="text-lg text-gray-400 max-w-3xl mx-auto font-light leading-relaxed">
                            Upload clear signature samples to create your secure verification profile. Multiple samples improve accuracy and security.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2">
                            <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl border border-gray-800 p-8 lg:p-10">
                                <div className="space-y-8">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-3">
                                            <Mail className="w-4 h-4 inline mr-2 text-amber-400" />
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="user@example.com"
                                            className="w-full px-5 py-4 text-white bg-gray-950/50 border border-gray-800 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all hover:border-gray-700 placeholder-gray-600"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-3">
                                            <Upload className="w-4 h-4 inline mr-2 text-amber-400" />
                                            Signature Image
                                        </label>

                                        <div
                                            className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${dragActive ? 'border-amber-400 bg-amber-400/5 scale-[1.02]' :
                                                    file ? 'border-green-500 bg-green-500/5' :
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
                                                            onClick={() => { setFile(null); setFilePreview(null); }}
                                                            className="text-sm text-red-400 hover:text-red-300 font-medium transition-colors"
                                                        >
                                                            Remove file
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div>
                                                    <div className="bg-gradient-to-r from-amber-400/10 to-orange-400/10 p-4 rounded-2xl w-fit mx-auto mb-6 border border-amber-400/20">
                                                        <Camera className="w-12 h-12 text-amber-400 mx-auto" />
                                                    </div>
                                                    <p className="text-xl font-medium text-white mb-2">Upload Signature Image</p>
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
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleSubmit}
                                        disabled={loading}
                                        className={`group w-full py-4 px-8 rounded-xl font-semibold text-base transition-all duration-300 ${loading ? 'bg-gray-800 cursor-not-allowed' :
                                                'bg-gradient-to-r from-amber-400 to-orange-400 hover:shadow-lg hover:shadow-amber-400/30 hover:scale-105'
                                            } text-gray-950`}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                                                Registering Signature...
                                            </>
                                        ) : (
                                            <>
                                                <Shield className="w-5 h-5 inline mr-2" />
                                                Register Signature
                                                <ArrowRight className="w-5 h-5 inline ml-2 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                </div>

                                {resp && (
                                    <div className={`mt-8 p-6 rounded-2xl border ${resp.ok ? 'bg-green-500/10 border-green-500/30 text-green-400' :
                                            'bg-red-500/10 border-red-500/30 text-red-400'
                                        }`}>
                                        <div className="flex items-start space-x-3">
                                            {resp.ok ? <CheckCircle className="w-6 h-6 mt-0.5 flex-shrink-0" /> :
                                                <XCircle className="w-6 h-6 mt-0.5 flex-shrink-0" />}
                                            <div>
                                                <p className="font-semibold text-lg mb-1 text-white">
                                                    {resp.ok ? 'Registration Successful!' : 'Registration Failed'}
                                                </p>
                                                <p className="text-sm">{resp.message}</p>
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
                                        <Zap className="w-5 h-5 text-amber-400" />
                                    </div>
                                    <h3 className="font-semibold text-white">💡 Best Practices</h3>
                                </div>
                                <ul className="space-y-3 text-sm text-gray-400 font-light">
                                    <li className="flex items-start space-x-2">
                                        <span className="text-amber-400 font-bold mt-1">•</span>
                                        <span>Use a clear, well-lit photo or scan</span>
                                    </li>
                                    <li className="flex items-start space-x-2">
                                        <span className="text-amber-400 font-bold mt-1">•</span>
                                        <span>Ensure signature is dark on light background</span>
                                    </li>
                                    <li className="flex items-start space-x-2">
                                        <span className="text-amber-400 font-bold mt-1">•</span>
                                        <span>Avoid shadows, glare, or distortions</span>
                                    </li>
                                    <li className="flex items-start space-x-2">
                                        <span className="text-amber-400 font-bold mt-1">•</span>
                                        <span>Register 3-5 samples for maximum accuracy</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-6 hover:border-amber-400/30 transition-all duration-300">
                                <div className="flex items-center space-x-3 mb-4">
                                    <div className="bg-gradient-to-r from-amber-400 to-orange-400 p-2 rounded-lg">
                                        <Shield className="w-5 h-5 text-gray-950" />
                                    </div>
                                    <h3 className="font-semibold text-white">🔒 Security</h3>
                                </div>
                                <div className="space-y-3">
                                    <div className="bg-gray-950/50 p-4 rounded-lg border border-gray-800">
                                        <p className="text-sm font-medium text-white mb-1">End-to-End Encryption</p>
                                        <p className="text-xs text-gray-400 font-light">Signatures encrypted before storage</p>
                                    </div>
                                    <div className="bg-gray-950/50 p-4 rounded-lg border border-gray-800">
                                        <p className="text-sm font-medium text-white mb-1">Hash-Based Storage</p>
                                        <p className="text-xs text-gray-400 font-light">Only unique features stored</p>
                                    </div>
                                    <div className="bg-gray-950/50 p-4 rounded-lg border border-gray-800">
                                        <p className="text-sm font-medium text-white mb-1">GDPR Compliant</p>
                                        <p className="text-xs text-gray-400 font-light">Full data protection rights</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-6 hover:border-amber-400/30 transition-all duration-300">
                                <h3 className="font-semibold text-white mb-4">📋 What Happens Next?</h3>
                                <div className="space-y-4">
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-amber-400/20 text-amber-400 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold flex-shrink-0 border border-amber-400/30">1</div>
                                        <p className="text-sm text-gray-400 font-light pt-1">Image preprocessing & quality check</p>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-amber-400/20 text-amber-400 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold flex-shrink-0 border border-amber-400/30">2</div>
                                        <p className="text-sm text-gray-400 font-light pt-1">Feature extraction using AI algorithms</p>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-amber-400/20 text-amber-400 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold flex-shrink-0 border border-amber-400/30">3</div>
                                        <p className="text-sm text-gray-400 font-light pt-1">Secure storage with encryption</p>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-green-500/20 text-green-400 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold flex-shrink-0 border border-green-400/30">✓</div>
                                        <p className="text-sm text-gray-400 font-light pt-1">Ready for verification!</p>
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