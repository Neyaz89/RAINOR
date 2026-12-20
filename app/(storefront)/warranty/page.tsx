'use client';

import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Shield, FileText, Search, Award, Clock, CheckCircle } from 'lucide-react';

export default function WarrantyPage() {
  const features = [
    {
      icon: Shield,
      title: 'Comprehensive Coverage',
      description: 'All RAINOR products come with manufacturer warranty against defects',
    },
    {
      icon: Award,
      title: 'Quality Assurance',
      description: 'Adapters: 6 months warranty | Cables: 3 months warranty',
    },
    {
      icon: Clock,
      title: 'Quick Processing',
      description: 'Fast claim approval and replacement within 7-10 business days',
    },
    {
      icon: CheckCircle,
      title: 'Easy Claims',
      description: 'Simple online claim submission with order number verification',
    },
  ];

  const warrantyPeriods = [
    {
      category: 'Adaptors / Chargers (All)',
      period: '6 months',
      coverage: 'Manufacturing defects',
    },
    {
      category: 'Cables (All Types)',
      period: '3 months',
      coverage: 'Manufacturing defects',
    },
  ];

  const claimProcess = [
    {
      step: 1,
      title: 'Submit Claim',
      description: 'Fill out the warranty claim form with order details and issue description',
    },
    {
      step: 2,
      title: 'Verification',
      description: 'Our team verifies your purchase and warranty eligibility within 24-48 hours',
    },
    {
      step: 3,
      title: 'Approval',
      description: 'Once approved, you will receive instructions for product return or replacement',
    },
    {
      step: 4,
      title: 'Resolution',
      description: 'Receive your replacement product or repair within 7-10 business days',
    },
  ];

  return (
    <div className="container-custom section">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <div className="w-20 h-20 bg-brand-blue bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Shield className="w-10 h-10 text-brand-blue" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-charcoal mb-4">
          Warranty Centre
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Your peace of mind is our priority. All RAINOR products are backed by comprehensive
          warranty coverage against manufacturing defects.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        <Link href="/warranty/claim">
          <Card hover padding="lg" className="h-full">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-brand-blue rounded-lg flex items-center justify-center">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-charcoal">Submit a Claim</h3>
                <p className="text-gray-600">File a new warranty claim</p>
              </div>
            </div>
            <Button variant="primary" fullWidth>
              Submit Claim
            </Button>
          </Card>
        </Link>

        <Link href="/warranty/track">
          <Card hover padding="lg" className="h-full">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-brand-red rounded-lg flex items-center justify-center">
                <Search className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-charcoal">Track a Claim</h3>
                <p className="text-gray-600">Check your claim status</p>
              </div>
            </div>
            <Button variant="outline" fullWidth>
              Track Claim
            </Button>
          </Card>
        </Link>
      </div>

      {/* Warranty Features */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-charcoal text-center mb-12">
          Why Choose RAINOR Warranty?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} padding="lg" className="text-center">
                <div className="w-16 h-16 bg-brand-blue bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-8 h-8 text-brand-blue" />
                </div>
                <h3 className="font-semibold text-charcoal mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Warranty Coverage */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-charcoal text-center mb-12">
          Warranty Coverage
        </h2>
        <div className="max-w-4xl mx-auto space-y-4">
          {warrantyPeriods.map((item) => (
            <Card
              key={item.category}
              padding="lg"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-charcoal mb-1">{item.category}</h3>
                  <p className="text-sm text-gray-600">{item.coverage}</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-charcoal text-lg">
                    {item.period}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Claim Process */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-charcoal text-center mb-12">
          How to File a Claim
        </h2>
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            {/* Connecting Line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200 hidden md:block" />

            <div className="space-y-8">
              {claimProcess.map((item) => (
                <div key={item.step} className="relative flex gap-6">
                  <div className="w-16 h-16 bg-brand-blue rounded-full flex items-center justify-center flex-shrink-0 relative z-10">
                    <span className="text-2xl font-bold text-white">{item.step}</span>
                  </div>
                  <div className="flex-1 pt-2">
                    <h3 className="text-xl font-semibold text-charcoal mb-2">
                      {item.title}
                    </h3>
                    <p className="text-gray-600">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Important Information */}
      <Card padding="lg" className="max-w-4xl mx-auto bg-blue-50 border-blue-200">
        <h3 className="text-xl font-semibold text-charcoal mb-4">Important Information</h3>
        <ul className="space-y-2 text-gray-700">
          <li className="flex items-start gap-2">
            <CheckCircle className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
            <span>
              Warranty is valid only with original purchase proof (order number or invoice)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
            <span>
              Physical damage, water damage, or misuse are not covered under warranty
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
            <span>
              Adapters/Chargers: 6 months warranty | Cables: 3 months warranty
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
            <span>
              Warranty period starts from the date of original purchase
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
            <span>
              For questions, contact our support team through the support centre
            </span>
          </li>
        </ul>
      </Card>

      {/* CTA */}
      <div className="text-center mt-12">
        <Link href="/warranty/claim">
          <Button variant="primary" size="lg">
            <FileText className="w-5 h-5 mr-2" />
            Submit Warranty Claim
          </Button>
        </Link>
      </div>
    </div>
  );
}
