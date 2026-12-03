'use client'

import Link from 'next/link'
import { Bot, ArrowLeft, Zap, Bot as BotIcon, MessageSquare, Download, Shield, Clock, Users, Star, Check } from 'lucide-react'

export default function FeaturesPage() {
  const features = [
    {
      icon: <MessageSquare className="h-8 w-8" />,
      title: "Natural Language Processing",
      description: "Describe your automation needs in plain English and watch as our AI creates the perfect n8n workflow.",
      benefits: ["No coding required", "Intuitive conversation", "Complex logic understanding"]
    },
    {
      icon: <BotIcon className="h-8 w-8" />,
      title: "Smart Workflow Generation",
      description: "Our AI understands n8n nodes, connections, and best practices to generate production-ready workflows.",
      benefits: ["500+ n8n nodes supported", "Optimal workflow structure", "Error handling included"]
    },
    {
      icon: <Download className="h-8 w-8" />,
      title: "Instant Export",
      description: "Generated workflows are immediately exportable as standard n8n JSON files, ready for import.",
      benefits: ["One-click download", "Standard n8n format", "Copy to clipboard"]
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Enterprise Security",
      description: "Your conversations and workflows are protected with enterprise-grade security and privacy.",
      benefits: ["End-to-end encryption", "No data retention", "SOC 2 compliant"]
    },
    {
      icon: <Clock className="h-8 w-8" />,
      title: "Real-time Generation",
      description: "Watch your workflows come to life in real-time as you chat with our AI assistant.",
      benefits: ["Instant feedback", "Live preview", "Iterative refinement"]
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: "Team Collaboration",
      description: "Share workflows, collaborate on automation projects, and build your team's workflow library.",
      benefits: ["Shared workspaces", "Version control", "Team templates"]
    }
  ]

  const useCases = [
    {
      title: "E-commerce Automation",
      description: "Automate order processing, inventory management, and customer communications",
      example: "Create a workflow that processes new Shopify orders, updates inventory, sends confirmation emails, and creates tasks in your project management tool."
    },
    {
      title: "Marketing Automation",
      description: "Streamline lead generation, email campaigns, and social media management",
      example: "Build workflows that capture leads from multiple sources, score them based on behavior, and trigger personalized email sequences."
    },
    {
      title: "Data Processing",
      description: "Transform, validate, and sync data across multiple platforms",
      example: "Set up automated data pipelines that fetch data from APIs, clean and transform it, then send it to your data warehouse."
    },
    {
      title: "Customer Support",
      description: "Automate ticket routing, response generation, and escalation processes",
      example: "Create workflows that analyze support tickets, categorize them, assign to appropriate agents, and follow up automatically."
    }
  ]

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
            Powerful Features for 
            <span className="text-primary-600"> Smart Automation</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover how our AI-powered platform transforms the way you create n8n workflows. 
            From natural language processing to instant exports, we've got everything you need.
          </p>
        </div>
      </section>

      {/* Main Features Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything You Need</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Comprehensive features designed to make n8n workflow creation effortless and efficient
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                <div className="text-primary-600 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 mb-6">{feature.description}</p>
                <ul className="space-y-2">
                  {feature.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-center space-x-2 text-sm text-gray-600">
                      <Check className="h-4 w-4 text-green-500" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-lg text-gray-600">Simple steps to create powerful n8n workflows</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Describe Your Need</h3>
              <p className="text-gray-600">
                Simply tell our AI what you want to automate in natural language. 
                No technical jargon required.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">AI Generates Workflow</h3>
              <p className="text-gray-600">
                Our AI analyzes your requirements and creates a complete n8n workflow 
                with all necessary nodes and connections.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">3</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Export & Use</h3>
              <p className="text-gray-600">
                Download your workflow as a standard n8n JSON file and import it 
                directly into your n8n instance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Popular Use Cases</h2>
            <p className="text-lg text-gray-600">See how different industries benefit from AI-generated workflows</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {useCases.map((useCase, index) => (
              <div key={index} className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{useCase.title}</h3>
                <p className="text-gray-600 mb-6">{useCase.description}</p>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-700 italic">
                    <strong>Example:</strong> {useCase.example}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Integration Showcase */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Supports 500+ N8N Nodes</h2>
            <p className="text-lg text-gray-600">
              Our AI understands and can work with the entire n8n ecosystem
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
            {[
              'Slack', 'Gmail', 'Shopify', 'Stripe', 'Notion', 'Airtable',
              'Discord', 'Zapier', 'Webhook', 'HTTP', 'Database', 'Schedule'
            ].map((integration, index) => (
              <div key={index} className="bg-white p-4 rounded-lg shadow-sm text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">{integration.slice(0, 2).toUpperCase()}</span>
                </div>
                <span className="text-sm font-medium text-gray-700">{integration}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Experience These Features?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Start creating powerful n8n workflows with AI today. No credit card required.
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
              Schedule Demo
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