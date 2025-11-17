"use client"
import React, { useState, useEffect } from 'react';
import { Shield, Menu, X, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`w-full top-0 z-50 transition-all duration-300 ${scrolled
                ? 'bg-gray-950/95 backdrop-blur-xl border-b border-gray-800/50 shadow-lg'
                : 'bg-transparent'
            }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center space-x-3 group">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-orange-400 rounded-xl blur opacity-50 group-hover:opacity-75 transition-opacity" />
                            <div className="relative bg-gradient-to-r from-amber-400 to-orange-400 p-2.5 rounded-xl transform group-hover:scale-110 transition-transform duration-300">
                                <Shield className="h-5 w-5 text-gray-950" />
                            </div>
                        </div>
                        <span className="text-xl font-semibold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                            SignatureGuard
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-1">
                        <Link
                            href="#features"
                            className="text-gray-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-gray-900/50 text-sm font-medium"
                        >
                            Features
                        </Link>
                        <Link
                            href="#how-it-works"
                            className="text-gray-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-gray-900/50 text-sm font-medium"
                        >
                            How It Works
                        </Link>
                        <Link
                            href="#users"
                            className="text-gray-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-gray-900/50 text-sm font-medium"
                        >
                            For You
                        </Link>
                    </div>

                    {/* CTA Buttons */}
                    <div className="hidden md:flex items-center space-x-3">
                        <Link
                            href="/register"
                            className="text-gray-300 hover:text-white transition-colors px-5 py-2.5 rounded-full text-sm font-medium hover:bg-gray-900/50"
                        >
                            Register
                        </Link>
                        <Link
                            href="/verify"
                            className="group bg-gradient-to-r from-amber-400 to-orange-400 text-gray-950 px-5 py-2.5 rounded-full text-sm font-semibold hover:shadow-lg hover:shadow-amber-400/30 transition-all duration-300 hover:scale-105 flex items-center space-x-1"
                        >
                            <span>Verify Now</span>
                            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-900/50 rounded-lg"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <div className={`md:hidden transition-all duration-300 ease-in-out ${isMenuOpen
                    ? 'max-h-screen opacity-100'
                    : 'max-h-0 opacity-0 overflow-hidden'
                }`}>
                <div className="bg-gray-900/95 backdrop-blur-xl border-t border-gray-800/50">
                    <div className="px-4 py-6 space-y-1">
                        <Link
                            href="#features"
                            className="block py-3 px-4 text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-lg transition-all"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Features
                        </Link>
                        <Link
                            href="#how-it-works"
                            className="block py-3 px-4 text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-lg transition-all"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            How It Works
                        </Link>
                        <Link
                            href="#users"
                            className="block py-3 px-4 text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-lg transition-all"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            For You
                        </Link>

                        <div className="pt-4 space-y-2">
                            <Link
                                href="/register"
                                className="block py-3 px-4 text-center text-gray-300 hover:text-white bg-gray-800/50 hover:bg-gray-800 rounded-lg transition-all font-medium"
                            >
                                Register
                            </Link>
                            <Link
                                href="/verify"
                                className="block py-3 px-4 text-center bg-gradient-to-r from-amber-400 to-orange-400 text-gray-950 rounded-lg font-semibold hover:shadow-lg transition-all"
                            >
                                Verify Now
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};