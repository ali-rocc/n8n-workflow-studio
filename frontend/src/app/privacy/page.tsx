'use client'

import Link from 'next/link'
import { Bot, ArrowLeft, Shield, Eye, Lock, Database, Users, Settings } from 'lucide-react'

export default function PrivacyPage() {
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
          <div className="flex justify-center mb-6">
            <Shield className="h-16 w-16 text-primary-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
          <p className="text-lg text-gray-600">
            Your privacy is our priority. Learn how we collect, use, and protect your data.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Last updated: January 2025
          </p>
        </div>
      </section>

      {/* Privacy Summary */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Privacy at a Glance</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              We believe in transparency. Here's how we handle your data:
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-green-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Eye className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">We Don't Sell Your Data</h3>
              <p className="text-gray-600">Your personal information is never sold to third parties. Period.</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Lock className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Enterprise Security</h3>
              <p className="text-gray-600">End-to-end encryption and enterprise-grade security protect your data.</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Settings className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">You Control Your Data</h3>
              <p className="text-gray-600">Access, modify, or delete your data anytime through your account settings.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Content */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <div className="space-y-8">
              
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Information We Collect</h2>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Information You Provide</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li><strong>Account Information:</strong> Name, email address, password, and profile details</li>
                  <li><strong>Billing Information:</strong> Payment details, billing address (processed securely by Stripe)</li>
                  <li><strong>Workflow Content:</strong> Chat messages, workflow descriptions, and generated configurations</li>
                  <li><strong>Support Communications:</strong> Messages sent through our support channels</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 mb-3">Information We Automatically Collect</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li><strong>Usage Data:</strong> How you interact with our service, features used, session duration</li>
                  <li><strong>Device Information:</strong> Browser type, operating system, IP address</li>
                  <li><strong>Cookies:</strong> Session cookies for authentication and functionality</li>
                  <li><strong>Performance Data:</strong> Error logs and performance metrics (anonymized)</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">2. How We Use Your Information</h2>
                <p className="text-gray-600 mb-4">
                  We use your information solely to provide and improve our service:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li><strong>Service Provision:</strong> Generate workflows, manage your account, process payments</li>
                  <li><strong>Communication:</strong> Send service updates, respond to support requests</li>
                  <li><strong>Improvement:</strong> Analyze usage patterns to enhance our AI and user experience</li>
                  <li><strong>Security:</strong> Detect and prevent fraud, abuse, and security threats</li>
                  <li><strong>Legal Compliance:</strong> Comply with legal obligations and enforce our terms</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Information Sharing</h2>
                <p className="text-gray-600 mb-4">
                  We do not sell your personal information. We may share your information only in these limited circumstances:
                </p>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Service Providers</h3>
                <p className="text-gray-600 mb-4">
                  We work with trusted third-party service providers who help us operate our service:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li><strong>Stripe:</strong> Payment processing (PCI DSS compliant)</li>
                  <li><strong>Firebase:</strong> Authentication and database services</li>
                  <li><strong>GROQ:</strong> AI processing for workflow generation</li>
                  <li><strong>Cloud Providers:</strong> Hosting and infrastructure services</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 mb-3">Legal Requirements</h3>
                <p className="text-gray-600 mb-4">
                  We may disclose information if required by law, such as:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li>Court orders or legal processes</li>
                  <li>Government agency requests</li>
                  <li>Protection of rights, property, or safety</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Data Security</h2>
                <p className="text-gray-600 mb-4">
                  We implement industry-standard security measures to protect your data:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li><strong>Encryption:</strong> All data is encrypted in transit and at rest</li>
                  <li><strong>Access Controls:</strong> Role-based access with multi-factor authentication</li>
                  <li><strong>Regular Audits:</strong> Security assessments and penetration testing</li>
                  <li><strong>Monitoring:</strong> 24/7 security monitoring and threat detection</li>
                  <li><strong>Compliance:</strong> SOC 2 Type II and other industry certifications</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Data Retention</h2>
                <p className="text-gray-600 mb-4">
                  We retain your information only as long as necessary:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li><strong>Account Data:</strong> Until you delete your account or request deletion</li>
                  <li><strong>Workflow Data:</strong> Until you delete workflows or close your account</li>
                  <li><strong>Usage Logs:</strong> 90 days for security and debugging purposes</li>
                  <li><strong>Billing Records:</strong> 7 years as required by law</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Your Rights and Choices</h2>
                <p className="text-gray-600 mb-4">
                  You have the following rights regarding your personal information:
                </p>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Access and Control</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li><strong>View Your Data:</strong> Access all personal information we have about you</li>
                  <li><strong>Update Information:</strong> Modify your account and profile information</li>
                  <li><strong>Export Data:</strong> Download your workflows and account data</li>
                  <li><strong>Delete Account:</strong> Permanently delete your account and associated data</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 mb-3">Communication Preferences</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li>Opt out of marketing communications</li>
                  <li>Customize notification settings</li>
                  <li>Choose communication channels</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Cookies and Tracking</h2>
                <p className="text-gray-600 mb-4">
                  We use cookies and similar technologies to enhance your experience:
                </p>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Essential Cookies</h3>
                <p className="text-gray-600 mb-4">
                  Required for basic functionality like authentication and security.
                </p>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Analytics Cookies</h3>
                <p className="text-gray-600 mb-4">
                  Help us understand how you use our service to improve performance and features.
                </p>
                
                <p className="text-gray-600">
                  You can control cookies through your browser settings, though disabling essential cookies may affect functionality.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">8. International Data Transfers</h2>
                <p className="text-gray-600 mb-4">
                  Our service operates globally, and your data may be transferred to and processed in countries other than your own. 
                  We ensure appropriate safeguards are in place for international transfers, including:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li>Standard contractual clauses</li>
                  <li>Adequacy decisions by regulatory authorities</li>
                  <li>Certification under approved frameworks</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Children's Privacy</h2>
                <p className="text-gray-600">
                  Our service is not intended for children under 13. We do not knowingly collect personal information 
                  from children under 13. If you believe we have collected such information, please contact us immediately.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Changes to This Policy</h2>
                <p className="text-gray-600 mb-4">
                  We may update this Privacy Policy from time to time. We will notify you of any material changes by:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-600 mb-4">
                  <li>Email notification to your registered address</li>
                  <li>Prominent notice on our website</li>
                  <li>In-app notification when you next visit</li>
                </ul>
                <p className="text-gray-600">
                  Your continued use of the service after changes take effect constitutes acceptance of the new policy.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Contact Us</h2>
                <p className="text-gray-600 mb-4">
                  If you have any questions about this Privacy Policy or our data practices, please contact us:
                </p>
                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">General Inquiries</h4>
                      <p className="text-gray-600">privacy@workflow-studio.example</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Data Protection Officer</h4>
                      <p className="text-gray-600">dpo@workflow-studio.example</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Mailing Address</h4>
                      <p className="text-gray-600">
                        n8n Workflow Studio<br />
                        [Company Address]<br />
                        [City, State, ZIP]
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Phone</h4>
                      <p className="text-gray-600">[Phone Number]</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-8">
                <p className="text-sm text-gray-500">
                  This Privacy Policy was last updated on January 2025. Previous versions are available upon request.
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Questions About Your Privacy?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            We're here to help. Contact our privacy team with any questions or concerns.
          </p>
          <Link
            href="/contact"
            className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Contact Privacy Team
          </Link>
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