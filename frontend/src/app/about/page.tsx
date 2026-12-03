'use client'

import Link from 'next/link'
import { Bot, ArrowLeft, Users, Target, Zap, Shield, Star, Github, Linkedin, Twitter } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <Link href="/" className="flex items-center space-x-2">
              <Bot className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">n8n Workflow Studio</span>
            </Link>
            <div className="flex items-center space-x-4">
              <Link 
                href="/"
                className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="text-sm font-medium">Back to Home</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary-50 to-primary-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            About n8n Workflow Studio
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We're revolutionizing automation by making n8n workflow creation as simple as having a conversation. 
            Our AI-powered platform democratizes workflow automation for everyone.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-600 mb-6">
                We believe that powerful automation shouldn't require deep technical knowledge. 
                Our mission is to bridge the gap between complex n8n workflows and everyday users 
                through the power of conversational AI.
              </p>
              <p className="text-lg text-gray-600">
                By combining the flexibility of n8n with the accessibility of natural language, 
                we're empowering businesses of all sizes to automate their processes efficiently.
              </p>
            </div>
            <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-8 text-white">
              <Target className="h-12 w-12 mb-4" />
              <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
              <p className="text-primary-100">
                A world where anyone can create sophisticated automation workflows 
                through simple conversation, democratizing the power of n8n for everyone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm">
              <Zap className="h-12 w-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-4">Simplicity First</h3>
              <p className="text-gray-600">
                We believe powerful tools should be simple to use. Complex automation 
                should be accessible through natural conversation.
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm">
              <Shield className="h-12 w-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-4">Privacy & Security</h3>
              <p className="text-gray-600">
                Your data and workflows are yours. We implement enterprise-grade 
                security to keep your automation safe and private.
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm">
              <Users className="h-12 w-12 text-primary-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-4">Community Driven</h3>
              <p className="text-gray-600">
                Built by the community, for the community. We listen to our users 
                and evolve based on real-world automation needs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Making an Impact</h2>
            <p className="text-lg text-gray-600">Numbers that tell our story</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600 mb-2">10K+</div>
              <div className="text-gray-600">Workflows Generated</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600 mb-2">500+</div>
              <div className="text-gray-600">Happy Users</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600 mb-2">99.9%</div>
              <div className="text-gray-600">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600 mb-2">24/7</div>
              <div className="text-gray-600">Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
            <p className="text-lg text-gray-600">The people behind the innovation</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">AI</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">AI Engineering Team</h3>
              <p className="text-gray-600 mb-4">Experts in machine learning and natural language processing</p>
              <div className="flex justify-center space-x-2">
                <Github className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
                <Linkedin className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
                <Twitter className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
              </div>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">N8</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">N8N Specialists</h3>
              <p className="text-gray-600 mb-4">Deep expertise in n8n workflows and automation patterns</p>
              <div className="flex justify-center space-x-2">
                <Github className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
                <Linkedin className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
                <Twitter className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
              </div>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">UX</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Product & Design</h3>
              <p className="text-gray-600 mb-4">Creating intuitive experiences for complex automation</p>
              <div className="flex justify-center space-x-2">
                <Github className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
                <Linkedin className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
                <Twitter className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Automation?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of users who are already creating powerful n8n workflows with AI
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/signup"
              className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Start Free Trial
            </Link>
            <Link
              href="/contact"
              className="border border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-colors"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Bot className="h-6 w-6 text-primary-400" />
                <span className="text-lg font-bold">n8n Workflow Studio</span>
              </div>
              <p className="text-gray-400">
                Simplifying n8n workflow creation through conversational AI.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <div className="space-y-2">
                <Link href="/features" className="block text-gray-400 hover:text-white">Features</Link>
                <Link href="/pricing" className="block text-gray-400 hover:text-white">Pricing</Link>
                <Link href="/auth/signup" className="block text-gray-400 hover:text-white">Sign Up</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <div className="space-y-2">
                <Link href="/about" className="block text-gray-400 hover:text-white">About</Link>
                <Link href="/contact" className="block text-gray-400 hover:text-white">Contact</Link>
                <Link href="/careers" className="block text-gray-400 hover:text-white">Careers</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <div className="space-y-2">
                <Link href="/privacy" className="block text-gray-400 hover:text-white">Privacy Policy</Link>
                <Link href="/terms" className="block text-gray-400 hover:text-white">Terms of Service</Link>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400">
            <p>&copy; 2025 n8n Workflow Studio. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}