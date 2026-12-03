'use client'

import Link from 'next/link'
import { Bot, ArrowLeft, Check, Star, Zap, Shield, Users, Crown, Sparkles } from 'lucide-react'

export default function PricingPage() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      description: "Perfect for getting started with AI workflow generation",
      features: [
        "5 workflows per month",
        "Basic n8n node support",
        "Community support",
        "Standard export formats",
        "Email support"
      ],
      notIncluded: [
        "Advanced AI features",
        "Priority support",
        "Team collaboration",
        "Custom integrations"
      ],
      cta: "Get Started Free",
      popular: false,
      color: "gray"
    },
    {
      name: "Pro",
      price: "$29",
      period: "per month",
      description: "For professionals and growing teams who need more power",
      features: [
        "Unlimited workflows",
        "All n8n nodes supported",
        "Advanced AI features",
        "Priority email support",
        "Workflow templates",
        "Export to multiple formats",
        "Basic team collaboration",
        "Workflow version history"
      ],
      notIncluded: [
        "Phone support",
        "Custom integrations",
        "SLA guarantees",
        "Enterprise security"
      ],
      cta: "Start Pro Trial",
      popular: true,
      color: "primary"
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "pricing",
      description: "For large organizations with advanced requirements",
      features: [
        "Everything in Pro",
        "Unlimited team members",
        "Phone & chat support",
        "Custom integrations",
        "SLA guarantees",
        "SSO & SAML",
        "Advanced security",
        "Dedicated account manager",
        "Custom training",
        "On-premise deployment"
      ],
      notIncluded: [],
      cta: "Contact Sales",
      popular: false,
      color: "premium"
    }
  ]

  const faqs = [
    {
      question: "How does the free plan work?",
      answer: "The free plan gives you 5 AI-generated workflows per month with basic n8n node support. It's perfect for trying out the platform and creating simple automations."
    },
    {
      question: "Can I upgrade or downgrade my plan anytime?",
      answer: "Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate any charges accordingly."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards (Visa, MasterCard, American Express) and PayPal. Enterprise customers can also pay via invoice."
    },
    {
      question: "Is there a long-term contract required?",
      answer: "No, all our plans are month-to-month with no long-term contracts. You can cancel anytime without any penalties."
    },
    {
      question: "Do you offer discounts for annual payments?",
      answer: "Yes! Annual subscribers get 2 months free (16.7% discount). Contact us for multi-year discount options."
    },
    {
      question: "What kind of support do you provide?",
      answer: "Free users get community support, Pro users get priority email support, and Enterprise users get phone, chat, and dedicated account management."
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
            Simple, Transparent 
            <span className="text-primary-600"> Pricing</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Choose the perfect plan for your automation needs. Start free and scale as you grow.
          </p>
          <div className="flex justify-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <Check className="h-4 w-4 text-green-500" />
              <span className="text-gray-600">No setup fees</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="h-4 w-4 text-green-500" />
              <span className="text-gray-600">Cancel anytime</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="h-4 w-4 text-green-500" />
              <span className="text-gray-600">14-day free trial</span>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <div 
                key={index} 
                className={`relative bg-white rounded-2xl shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
                  plan.popular 
                    ? 'border-primary-500 transform scale-105' 
                    : 'border-gray-200'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-primary-500 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center space-x-1">
                      <Star className="h-4 w-4" />
                      <span>Most Popular</span>
                    </div>
                  </div>
                )}
                
                <div className="p-8">
                  {/* Plan Header */}
                  <div className="text-center mb-8">
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4 ${
                      plan.color === 'primary' ? 'bg-primary-100' :
                      plan.color === 'premium' ? 'bg-purple-100' : 'bg-gray-100'
                    }`}>
                      {plan.color === 'primary' ? <Zap className="h-6 w-6 text-primary-600" /> :
                       plan.color === 'premium' ? <Crown className="h-6 w-6 text-purple-600" /> :
                       <Users className="h-6 w-6 text-gray-600" />}
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                    <div className="mb-2">
                      <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                      {plan.price !== 'Custom' && <span className="text-gray-600">/{plan.period}</span>}
                    </div>
                    <p className="text-gray-600">{plan.description}</p>
                  </div>

                  {/* Features */}
                  <div className="mb-8">
                    <h4 className="font-semibold text-gray-900 mb-4">What's included:</h4>
                    <ul className="space-y-3">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start space-x-3">
                          <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-600">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA Button */}
                  <Link
                    href={plan.cta === "Contact Sales" ? "/contact" : "/auth/signup"}
                    className={`w-full block text-center py-3 px-4 rounded-lg font-semibold transition-colors ${
                      plan.popular
                        ? 'bg-primary-600 text-white hover:bg-primary-700'
                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Compare Plans</h2>
            <p className="text-lg text-gray-600">Detailed feature comparison across all plans</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-lg shadow-lg overflow-hidden">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Features</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Free</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Pro</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Monthly workflows</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">5</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Unlimited</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Unlimited</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">N8N nodes supported</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Basic</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">All 500+</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">All 500+</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Team collaboration</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">❌</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">✅</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">✅</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">Priority support</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">❌</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Email</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">Phone & Chat</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Custom integrations</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">❌</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">❌</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">✅</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">SLA guarantee</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">❌</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">❌</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-600">99.9%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-gray-600">Everything you need to know about our pricing</p>
          </div>
          <div className="space-y-8">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{faq.question}</h3>
                <p className="text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of users creating powerful n8n workflows with AI. Start your free trial today.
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
              Talk to Sales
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