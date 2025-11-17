import { Shield } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-gray-950 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-gradient-to-r from-amber-400 to-orange-400 p-2 rounded-lg">
                <Shield className="h-5 w-5 text-gray-950" />
              </div>
              <span className="text-xl font-medium">SignatureGuard</span>
            </div>
            <p className="text-gray-400 mb-4 max-w-md font-light text-sm">
              Leading the future of signature verification with advanced AI and machine learning technology.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-4 text-white">Product</h4>
            <ul className="space-y-2 text-gray-400 text-sm font-light">
              <li><a href="#" className="hover:text-amber-400 transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">API</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Documentation</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4 text-white">Support</h4>
            <ul className="space-y-2 text-gray-400 text-sm font-light">
              <li><a href="#" className="hover:text-amber-400 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-amber-400 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p className="text-sm font-light">&copy; 2025 SignatureGuard. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
