'use client'

import Link from 'next/link'
import { Bot, ArrowLeft } from 'lucide-react'

export default function TermsPage() {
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
      <section className="py-12 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms of Service</h1>
          <p className="text-lg text-gray-600">
            Last updated: January 2025
          </p>
        </div>
      </section>

      {/* Terms Content */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <div className="space-y-8">
              
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Acceptance of Terms</h2>
                <p className="text-gray-600 mb-4">
                  By accessing or using n8n Workflow Studio ("Service"), you agree to be bound by these Terms of Service ("Terms"). 
                  If you disagree with any part of these terms, then you may not access the Service.
                </p>
                <p className="text-gray-600">
                  These Terms apply to all visitors, users, and others who access or use the Service.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Description of Service</h2>
                <p className="text-gray-600 mb-4">
                  n8n Workflow Studio is a platform that uses artificial intelligence to generate n8n workflow configurations 
                  based on natural language descriptions provided by users. The Service includes:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li>AI-powered workflow generation</li>
                  <li>Export functionality for n8n-compatible JSON files</li>
                  <li>User account management</li>
                  <li>Collaboration features</li>
                  <li>Support and documentation</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">3. User Accounts</h2>
                <p className="text-gray-600 mb-4">
                  To access certain features of the Service, you must register for an account. You agree to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li>Provide accurate, current, and complete information during registration</li>
                  <li>Maintain and update your account information</li>
                  <li>Maintain the security of your password and account</li>
                  <li>Notify us immediately of any unauthorized access</li>
                  <li>Accept responsibility for all activities under your account</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Acceptable Use</h2>
                <p className="text-gray-600 mb-4">
                  You agree not to use the Service to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li>Violate any applicable laws or regulations</li>
                  <li>Infringe upon the rights of others</li>
                  <li>Generate workflows for illegal or harmful activities</li>
                  <li>Attempt to gain unauthorized access to our systems</li>
                  <li>Interfere with or disrupt the Service</li>
                  <li>Upload malicious code or harmful content</li>
                  <li>Use the Service for competitive analysis or reverse engineering</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Intellectual Property</h2>
                <p className="text-gray-600 mb-4">
                  <strong>Service Content:</strong> The Service and its original content, features, and functionality are 
                  owned by n8n Workflow Studio and are protected by international copyright, trademark, patent, trade secret, 
                  and other intellectual property laws.
                </p>
                <p className="text-gray-600 mb-4">
                  <strong>User Content:</strong> You retain ownership of any intellectual property rights in content you 
                  submit to the Service. By submitting content, you grant us a license to use, modify, and display such content.
                </p>
                <p className="text-gray-600">
                  <strong>Generated Workflows:</strong> You own the workflows generated through our Service and may use them 
                  according to these Terms.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Privacy and Data</h2>
                <p className="text-gray-600 mb-4">
                  Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your data 
                  when you use the Service. By using the Service, you agree to the collection and use of information in 
                  accordance with our Privacy Policy.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Subscription and Payment</h2>
                <p className="text-gray-600 mb-4">
                  <strong>Billing:</strong> Paid subscriptions are billed in advance on a monthly or annual basis. 
                  All fees are non-refundable except as required by law.
                </p>
                <p className="text-gray-600 mb-4">
                  <strong>Auto-Renewal:</strong> Subscriptions automatically renew unless cancelled before the renewal date.
                </p>
                <p className="text-gray-600 mb-4">
                  <strong>Cancellation:</strong> You may cancel your subscription at any time. Cancellation takes effect 
                  at the end of the current billing period.
                </p>
                <p className="text-gray-600">
                  <strong>Price Changes:</strong> We may modify subscription fees with 30 days' notice.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Service Availability</h2>
                <p className="text-gray-600 mb-4">
                  We strive to maintain high availability but do not guarantee uninterrupted access to the Service. 
                  We may modify, suspend, or discontinue the Service at any time with reasonable notice.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Disclaimers</h2>
                <p className="text-gray-600 mb-4">
                  The Service is provided "as is" and "as available" without warranties of any kind. We disclaim all 
                  warranties, express or implied, including but not limited to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li>Merchantability and fitness for a particular purpose</li>
                  <li>Non-infringement of third-party rights</li>
                  <li>Accuracy or completeness of generated workflows</li>
                  <li>Uninterrupted or error-free operation</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Limitation of Liability</h2>
                <p className="text-gray-600 mb-4">
                  To the maximum extent permitted by law, n8n Workflow Studio shall not be liable for any indirect, 
                  incidental, special, consequential, or punitive damages, including but not limited to loss of profits, 
                  data, or other intangible losses.
                </p>
                <p className="text-gray-600">
                  Our total liability shall not exceed the amount paid by you for the Service in the 12 months 
                  preceding the claim.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Indemnification</h2>
                <p className="text-gray-600">
                  You agree to indemnify and hold harmless n8n Workflow Studio and its affiliates from any claims, 
                  damages, or expenses arising from your use of the Service, violation of these Terms, or infringement 
                  of any rights of another party.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Termination</h2>
                <p className="text-gray-600 mb-4">
                  We may terminate or suspend your account and access to the Service immediately, without prior notice, 
                  for any reason, including breach of these Terms.
                </p>
                <p className="text-gray-600">
                  Upon termination, your right to use the Service will cease immediately, but these Terms shall remain 
                  in effect regarding prior use of the Service.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">13. Governing Law</h2>
                <p className="text-gray-600">
                  These Terms shall be governed by and construed in accordance with the laws of [Jurisdiction], 
                  without regard to its conflict of law provisions. Any disputes shall be resolved in the courts 
                  of [Jurisdiction].
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">14. Changes to Terms</h2>
                <p className="text-gray-600 mb-4">
                  We reserve the right to modify these Terms at any time. We will notify users of any material changes 
                  via email or through the Service.
                </p>
                <p className="text-gray-600">
                  Your continued use of the Service after such modifications constitutes acceptance of the new Terms.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">15. Contact Information</h2>
                <p className="text-gray-600">
                  If you have any questions about these Terms, please contact us at:
                </p>
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-600">
                    Email: legal@workflow-studio.example<br />
                    Address: [Company Address]<br />
                    Phone: [Phone Number]
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-8">
                <p className="text-sm text-gray-500">
                  These Terms of Service were last updated on January 2025. Previous versions are available upon request.
                </p>
              </div>

            </div>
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