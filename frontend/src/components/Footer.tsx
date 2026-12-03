'use client'

import Link from 'next/link'
import { Bot } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Bot className="h-6 w-6 text-primary-400" />
              <span className="text-lg font-bold">n8n Workflow Studio</span>
            </div>
            <p className="text-gray-400 mb-4">
              Simplifying n8n workflow creation through conversational AI.
            </p>
            <p className="text-gray-500 text-sm">
              Transform your automation ideas into production-ready workflows with the power of AI.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Product</h4>
            <div className="space-y-2">
              <Link href="/features" className="block text-gray-400 hover:text-white transition-colors">Features</Link>
              <Link href="/pricing" className="block text-gray-400 hover:text-white transition-colors">Pricing</Link>
              <Link href="/auth/signup" className="block text-gray-400 hover:text-white transition-colors">Sign Up</Link>
              <Link href="/dashboard" className="block text-gray-400 hover:text-white transition-colors">Dashboard</Link>
              <Link href="/auth/login" className="block text-gray-400 hover:text-white transition-colors">Sign In</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <div className="space-y-2">
              <Link href="/about" className="block text-gray-400 hover:text-white transition-colors">About</Link>
              <Link href="/contact" className="block text-gray-400 hover:text-white transition-colors">Contact</Link>
              <Link href="/careers" className="block text-gray-400 hover:text-white transition-colors">Careers</Link>
              <Link href="/blog" className="block text-gray-400 hover:text-white transition-colors">Blog</Link>
              <Link href="/partners" className="block text-gray-400 hover:text-white transition-colors">Partners</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Legal & Support</h4>
            <div className="space-y-2">
              <Link href="/privacy" className="block text-gray-400 hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="block text-gray-400 hover:text-white transition-colors">Terms of Service</Link>
              <Link href="/security" className="block text-gray-400 hover:text-white transition-colors">Security</Link>
              <Link href="/help" className="block text-gray-400 hover:text-white transition-colors">Help Center</Link>
              <Link href="/status" className="block text-gray-400 hover:text-white transition-colors">Status</Link>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              &copy; 2025 n8n Workflow Studio. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                Twitter
              </a>
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                GitHub
              </a>
              <a 
                href="https://discord.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                Discord
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}