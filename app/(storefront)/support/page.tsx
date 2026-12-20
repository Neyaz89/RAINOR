'use client';

import Link from 'next/link';
import { useState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { MessageCircle, Mail, Phone, FileText, ChevronDown, ChevronUp } from 'lucide-react';

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const faqs = [
    {
      category: 'Orders & Shipping',
      questions: [
        {
          q: 'How long does shipping take?',
          a: 'Standard shipping typically takes 5-7 business days. You will receive a tracking number once your order ships. Orders above ₹999 qualify for free shipping.',
        },
        {
          q: 'Can I track my order?',
          a: 'Yes! Once your order ships, you will receive a tracking number via email. You can also track your order by logging into your account and viewing your order history.',
        },
        {
          q: 'What is your return policy?',
          a: 'We offer a 7-day return policy on most products from the date of delivery. Products must be unused and in original packaging. Please contact support to initiate a return.',
        },
        {
          q: 'Can I cancel my order?',
          a: 'You can cancel your order before it ships. Please contact us immediately if you need to cancel. Once shipped, you will need to follow the return process.',
        },
      ],
    },
    {
      category: 'Products & Warranty',
      questions: [
        {
          q: 'What warranty do RAINOR products have?',
          a: 'Most adaptors come with 12-month warranty. The 45W Adaptor includes extended 18-month warranty with one-time e-warranty replacement. Cables have 6-month warranty. All warranties cover manufacturing defects.',
        },
        {
          q: 'How do I claim warranty?',
          a: 'Visit our Warranty Centre to submit a claim. You will need your order number and product details. Our team will review your claim within 24-48 hours.',
        },
        {
          q: 'Are your products genuine?',
          a: 'Yes, all RAINOR products sold on this website are 100% genuine and come with official warranty. We do not sell counterfeit or replica products.',
        },
        {
          q: 'What does the 45W e-warranty include?',
          a: 'The 45W Adaptor includes an extended 18-month warranty period plus one-time e-warranty replacement if needed during the warranty period.',
        },
      ],
    },
    {
      category: 'Payments & Pricing',
      questions: [
        {
          q: 'What payment methods do you accept?',
          a: 'We accept all major credit cards, debit cards, UPI, net banking, and digital wallets through Razorpay secure payment gateway.',
        },
        {
          q: 'Is it safe to pay on your website?',
          a: 'Yes, absolutely! All payments are processed through Razorpay, which uses industry-standard encryption and security measures. We never store your payment information.',
        },
        {
          q: 'Do you offer COD (Cash on Delivery)?',
          a: 'Currently, we only accept online payments through Razorpay. COD may be available in the future based on demand.',
        },
        {
          q: 'Can I get a refund?',
          a: 'Yes, refunds are processed for eligible returns within 7-10 business days after we receive and inspect the returned product.',
        },
      ],
    },
    {
      category: 'Account & Technical',
      questions: [
        {
          q: 'How do I reset my password?',
          a: 'Click on "Forgot Password" on the login page and enter your email. You will receive a password reset link via email.',
        },
        {
          q: 'Can I change my email address?',
          a: 'For security reasons, email changes must be done through our support team. Please contact us with your request.',
        },
        {
          q: 'Why is the website not loading properly?',
          a: 'Try clearing your browser cache and cookies. If the issue persists, try using a different browser or device. Contact support if problems continue.',
        },
        {
          q: 'How do I delete my account?',
          a: 'You can request account deletion from your Account Settings page. Please note this action is permanent and cannot be undone.',
        },
      ],
    },
  ];

  const filteredFaqs = searchQuery
    ? faqs.map((category) => ({
        ...category,
        questions: category.questions.filter(
          (item) =>
            item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.a.toLowerCase().includes(searchQuery.toLowerCase())
        ),
      })).filter((category) => category.questions.length > 0)
    : faqs;

  return (
    <div className="container-custom section">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="w-20 h-20 bg-brand-blue bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-6">
          <MessageCircle className="w-10 h-10 text-brand-blue" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-charcoal mb-4">
          How can we help you?
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          Find answers to common questions or get in touch with our support team
        </p>

        {/* Search */}
        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <Input
              type="text"
              placeholder="Search for answers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-12"
            />
            <FileText className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Quick Contact Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        <Link href="/support/ticket">
          <Card hover padding="lg" className="text-center h-full">
            <div className="w-16 h-16 bg-brand-blue bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-8 h-8 text-brand-blue" />
            </div>
            <h3 className="text-xl font-semibold text-charcoal mb-2">Submit a Ticket</h3>
            <p className="text-gray-600 mb-4">Get personalized help from our support team</p>
            <Button variant="primary" fullWidth>
              Create Ticket
            </Button>
          </Card>
        </Link>

        <Card padding="lg" className="text-center">
          <div className="w-16 h-16 bg-brand-red bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-brand-red" />
          </div>
          <h3 className="text-xl font-semibold text-charcoal mb-2">Email Support</h3>
          <p className="text-gray-600 mb-4">support@rainor.com</p>
          <Button
            variant="outline"
            fullWidth
            onClick={() => (window.location.href = 'mailto:support@rainor.com')}
          >
            Send Email
          </Button>
        </Card>

        <Card padding="lg" className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Phone className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-charcoal mb-2">Phone Support</h3>
          <p className="text-gray-600 mb-4">Mon-Fri, 9 AM - 6 PM</p>
          <Button variant="outline" fullWidth onClick={() => (window.location.href = 'tel:+911234567890')}>
            Call Now
          </Button>
        </Card>
      </div>

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-charcoal text-center mb-12">
          Frequently Asked Questions
        </h2>

        {filteredFaqs.length === 0 ? (
          <Card padding="lg">
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>No FAQs found matching your search.</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setSearchQuery('')}
              >
                Clear Search
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-8">
            {filteredFaqs.map((category, categoryIndex) => (
              <div key={categoryIndex}>
                <h3 className="text-2xl font-semibold text-charcoal mb-4">
                  {category.category}
                </h3>
                <div className="space-y-3">
                  {category.questions.map((item, index) => {
                    const faqIndex = categoryIndex * 100 + index;
                    const isOpen = openFaq === faqIndex;

                    return (
                      <Card key={index} padding="none" className="overflow-hidden">
                        <button
                          onClick={() => setOpenFaq(isOpen ? null : faqIndex)}
                          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                        >
                          <span className="font-semibold text-charcoal pr-4">{item.q}</span>
                          {isOpen ? (
                            <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-6 pb-4 text-gray-700 border-t border-gray-100">
                            <p className="pt-4">{item.a}</p>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Additional Help */}
      <Card padding="lg" className="max-w-4xl mx-auto mt-12 bg-blue-50 border-blue-200">
        <div className="text-center">
          <h3 className="text-xl font-semibold text-charcoal mb-2">
            Still need help?
          </h3>
          <p className="text-gray-600 mb-6">
            Can't find what you're looking for? Our support team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/support/ticket">
              <Button variant="primary">Submit a Support Ticket</Button>
            </Link>
            <Link href="/warranty">
              <Button variant="outline">Visit Warranty Centre</Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
