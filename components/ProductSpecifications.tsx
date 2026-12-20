'use client';

import { Check } from 'lucide-react';

interface SpecSection {
  title: string;
  items: { label: string; value: string | string[] }[];
}

interface ProductSpecificationsProps {
  productSlug: string;
  productName: string;
}

const specificationsData: Record<string, SpecSection[]> = {
  // 45W Charger - RNACBST-N01
  'rainor-45w-gan-fast-charger': [
    {
      title: 'General',
      items: [
        { label: 'Model Number', value: 'RNACBST-N01 (BST-006)' },
        { label: 'Brand', value: 'RAINOR' },
        { label: 'Type', value: 'Single Port Wall Charger' },
        { label: 'Color', value: 'Premium White' },
        { label: 'Universal Voltage', value: 'Yes' },
      ],
    },
    {
      title: 'Power Specifications',
      items: [
        { label: 'Output Wattage', value: '45W Maximum' },
        { label: 'Output Current', value: '2.25A' },
        { label: 'Power Input', value: 'AC 100-240V 50/60Hz' },
        { label: 'Charging Technology', value: 'Quick Charge' },
        { label: 'Smart IC Technology', value: 'Auto Detection & Power Optimization' },
      ],
    },
    {
      title: 'Connectivity',
      items: [
        { label: 'Output Interface', value: 'USB Type-C Cable' },
        { label: 'Connector Type', value: 'USB Type-C Cable' },
        { label: 'Detachable USB Cable', value: 'Yes' },
        { label: 'Cable Type', value: 'Detachable Cable Included' },
        { label: 'Number of Devices Charged', value: '1' },
        { label: 'Dual USB Ports', value: 'No' },
      ],
    },
    {
      title: 'Safety Features',
      items: [
        { label: 'Protection System', value: ['Over Voltage Protection', 'Over Current Protection', 'Over Temperature Protection', 'Short Circuit Protection'] },
        { label: 'Material', value: 'Fireproof PC Body' },
        { label: 'Smart IC Chipset', value: 'Intelligent Device Detection' },
        { label: 'Heat Management', value: 'Advanced Thermal Protection' },
      ],
    },
    {
      title: 'Compatibility',
      items: [
        { label: 'Suitable Device', value: 'Mobile Phones & Tablets' },
        { label: 'Designed For', value: ['Smartphones', 'Tablets', 'USB-C Devices'] },
        { label: 'Universal Compatibility', value: 'All USB Type-C Compatible Devices' },
      ],
    },
    {
      title: 'Physical Specifications',
      items: [
        { label: 'Dimensions (L × W × H)', value: '8 × 5 × 3 cm' },
        { label: 'Weight', value: '180g (Package)' },
        { label: 'Design', value: 'Compact Premium Design' },
      ],
    },
    {
      title: 'Warranty & Support',
      items: [
        { label: 'Domestic Warranty', value: '6 Months' },
        { label: 'Covered in Warranty', value: 'Manufacturing Defects' },
        { label: 'Not Covered in Warranty', value: 'Physical Damage, Water Damage' },
        { label: 'Manufacturer', value: 'RAINOR Electronics, India' },
      ],
    },
    {
      title: 'In The Box',
      items: [
        { label: 'Package Contents', value: ['1 × Fast Charger (45W)', '1 × USB Type-C Data Cable'] },
        { label: 'Net Quantity', value: '1' },
      ],
    },
  ],

  // 25W Charger - RNACBST-N02
  'rainor-25w-fast-charger': [
    {
      title: 'General',
      items: [
        { label: 'Model Number', value: 'RNACBST-N02 (BST-006)' },
        { label: 'Brand', value: 'RAINOR' },
        { label: 'Type', value: 'Single Port Wall Charger' },
        { label: 'Color', value: 'Premium White' },
        { label: 'Universal Voltage', value: 'Yes' },
      ],
    },
    {
      title: 'Power Specifications',
      items: [
        { label: 'Output Wattage', value: '25W Maximum' },
        { label: 'Output Current', value: '2A' },
        { label: 'Power Input', value: 'AC 110-240V 50/60Hz' },
        { label: 'Charging Technology', value: 'Quick Charge with Smart IC' },
      ],
    },
    {
      title: 'Connectivity',
      items: [
        { label: 'Output Interface', value: 'USB Type-C to Lightning Cable' },
        { label: 'Connector Type', value: 'Type-C to Lightning Cable' },
        { label: 'Detachable USB Cable', value: 'Yes' },
        { label: 'Number of Devices Charged', value: '1' },
      ],
    },
    {
      title: 'Safety Features',
      items: [
        { label: 'Protection System', value: ['Over Voltage Protection', 'Over Current Protection', 'Short Circuit Protection', 'Temperature Protection'] },
        { label: 'Material', value: 'Fireproof PC Housing' },
        { label: 'Multi-Layer Protection', value: 'Yes' },
      ],
    },
    {
      title: 'Compatibility',
      items: [
        { label: 'Suitable Device', value: 'iPhone, iPad, Lightning Devices' },
        { label: 'Designed For', value: ['iPhone Series', 'iPad', 'AirPods', 'Lightning Compatible Devices'] },
      ],
    },
    {
      title: 'Physical Specifications',
      items: [
        { label: 'Dimensions (L × W × H)', value: '8 × 5 × 3 cm' },
        { label: 'Weight', value: '180g (Package)' },
      ],
    },
    {
      title: 'Warranty & Support',
      items: [
        { label: 'Domestic Warranty', value: '6 Months' },
        { label: 'Covered in Warranty', value: 'Manufacturing Defects' },
        { label: 'Not Covered in Warranty', value: 'Physical Damage, Water Damage' },
      ],
    },
    {
      title: 'In The Box',
      items: [
        { label: 'Package Contents', value: ['1 × Fast Charger (25W)', '1 × USB Type-C to Lightning Cable'] },
      ],
    },
  ],

  // 65W Dual Port - RNACBST-AP08
  'rainor-65w-dual-port-gan-charger': [
    {
      title: 'General',
      items: [
        { label: 'Model Number', value: 'RNACBST-AP08 (BST-006)' },
        { label: 'Brand', value: 'RAINOR' },
        { label: 'Type', value: 'Dual Port Wall Charger' },
        { label: 'Universal Voltage', value: 'Yes' },
      ],
    },
    {
      title: 'Power Specifications',
      items: [
        { label: 'Total Output Wattage', value: '65W Maximum' },
        { label: 'Output Current', value: '3A' },
        { label: 'Power Input', value: 'AC 100-240V 50/60Hz' },
        { label: 'Charging Technology', value: 'Quick Charge with Smart IC Power Management' },
      ],
    },
    {
      title: 'Connectivity',
      items: [
        { label: 'Output Ports', value: 'USB Type-C + USB-A (Dual Port)' },
        { label: 'Dual USB Ports', value: 'Yes' },
        { label: 'Number of Devices Charged', value: '2 Simultaneously' },
        { label: 'Detachable USB Cable', value: 'Yes' },
      ],
    },
    {
      title: 'Safety Features',
      items: [
        { label: 'Protection System', value: ['Over Voltage Protection', 'Over Current Protection', 'Temperature Protection', 'Short Circuit Protection'] },
        { label: 'Material', value: 'Fireproof PC Construction' },
        { label: 'Smart IC Technology', value: 'Intelligent Power Distribution' },
      ],
    },
    {
      title: 'Compatibility',
      items: [
        { label: 'Suitable Device', value: 'Mobile Phones, Tablets, Earbuds' },
        { label: 'Designed For', value: ['Smartphones', 'Tablets', 'Earbuds', 'USB Powered Gadgets'] },
      ],
    },
    {
      title: 'Physical Specifications',
      items: [
        { label: 'Dimensions (L × W × H)', value: '8 × 5 × 3 cm' },
        { label: 'Weight', value: '180g (Package)' },
      ],
    },
    {
      title: 'Warranty & Support',
      items: [
        { label: 'Domestic Warranty', value: '6 Months' },
        { label: 'Covered in Warranty', value: 'Manufacturing Defects' },
        { label: 'Not Covered in Warranty', value: 'Physical Damage, Water Damage' },
      ],
    },
    {
      title: 'In The Box',
      items: [
        { label: 'Package Contents', value: ['1 × Dual Port Charger (65W)', '1 × USB Type-C Data Cable'] },
      ],
    },
  ],

  // 65W Single Port - RNACBST-62
  'rainor-65w-gan-ultra-charger': [
    {
      title: 'General',
      items: [
        { label: 'Model Number', value: 'RNACBST-62 (BST-005)' },
        { label: 'Brand', value: 'RAINOR' },
        { label: 'Type', value: 'Single Port Wall Charger' },
        { label: 'Universal Voltage', value: 'Yes' },
      ],
    },
    {
      title: 'Power Specifications',
      items: [
        { label: 'Output Wattage', value: '65W Maximum' },
        { label: 'Output Current', value: '3A' },
        { label: 'Power Input', value: 'AC 100-240V 50/60Hz' },
        { label: 'Charging Technology', value: 'Quick Charge' },
      ],
    },
    {
      title: 'Connectivity',
      items: [
        { label: 'Output Interface', value: 'USB Type-C Cable' },
        { label: 'Detachable USB Cable', value: 'Yes' },
        { label: 'Number of Devices Charged', value: '1' },
      ],
    },
    {
      title: 'Safety Features',
      items: [
        { label: 'Protection System', value: ['Over Voltage Protection', 'Over Current Protection', 'Over Temperature Protection', 'Short Circuit Protection'] },
        { label: 'Material', value: 'Fireproof PC Body' },
        { label: 'Smart IC Chipset', value: 'Automatic Output Adjustment' },
      ],
    },
    {
      title: 'Compatibility',
      items: [
        { label: 'Suitable Device', value: 'Android Smartphones, Tablets, Accessories' },
        { label: 'Designed For', value: ['Android Smartphones', 'Tablets', 'USB Devices'] },
      ],
    },
    {
      title: 'Physical Specifications',
      items: [
        { label: 'Dimensions (L × W × H)', value: '8 × 5 × 3 cm' },
        { label: 'Weight', value: '180g (Package)' },
        { label: 'Design', value: 'Compact Lightweight Design' },
      ],
    },
    {
      title: 'Warranty & Support',
      items: [
        { label: 'Domestic Warranty', value: '6 Months' },
        { label: 'Covered in Warranty', value: 'Manufacturing Defects' },
        { label: 'Not Covered in Warranty', value: 'Physical Damage, Water Damage' },
      ],
    },
    {
      title: 'In The Box',
      items: [
        { label: 'Package Contents', value: ['1 × Fast Charger (65W)', '1 × Charging Cable'] },
      ],
    },
  ],

  // 80W Charger - RNACBST-68
  'rainor-80w-gan-pro-charger': [
    {
      title: 'General',
      items: [
        { label: 'Model Number', value: 'RNACBST-68 (BST-005)' },
        { label: 'Brand', value: 'RAINOR' },
        { label: 'Type', value: 'Single Port Wall Charger' },
        { label: 'Universal Voltage', value: 'Yes' },
      ],
    },
    {
      title: 'Power Specifications',
      items: [
        { label: 'Output Wattage', value: '80W Super Fast Charging' },
        { label: 'Output Current', value: '4A' },
        { label: 'Power Input', value: 'AC 100-240V 50/60Hz' },
        { label: 'Charging Technology', value: 'Quick Charge with Smart IC' },
      ],
    },
    {
      title: 'Connectivity',
      items: [
        { label: 'Output Interface', value: 'USB High-Power Output' },
        { label: 'Connector Type', value: 'USB Type-C Cable' },
        { label: 'Detachable USB Cable', value: 'Yes' },
        { label: 'Number of Devices Charged', value: '1' },
      ],
    },
    {
      title: 'Safety Features',
      items: [
        { label: 'Protection System', value: ['Over Voltage Protection', 'Over Current Protection', 'Over Heat Protection', 'Short Circuit Protection'] },
        { label: 'Material', value: 'Fireproof PC Housing' },
        { label: 'Multi-Layer Safety Protection', value: 'Yes' },
      ],
    },
    {
      title: 'Compatibility',
      items: [
        { label: 'Suitable Device', value: 'Smartphones, Tablets, USB Devices' },
        { label: 'Designed For', value: ['Smartphones', 'Tablets', 'USB Charging Devices'] },
      ],
    },
    {
      title: 'Physical Specifications',
      items: [
        { label: 'Dimensions (L × W × H)', value: '8 × 5 × 3 cm' },
        { label: 'Weight', value: '180g (Package)' },
        { label: 'Design', value: 'Travel Friendly Design' },
      ],
    },
    {
      title: 'Warranty & Support',
      items: [
        { label: 'Domestic Warranty', value: '6 Months' },
        { label: 'Covered in Warranty', value: 'Manufacturing Defects' },
        { label: 'Not Covered in Warranty', value: 'Physical Damage, Water Damage' },
      ],
    },
    {
      title: 'In The Box',
      items: [
        { label: 'Package Contents', value: ['1 × Super Fast Charger (80W)', '1 × Charging Cable'] },
      ],
    },
  ],

  // 65W USB to Type-C Cable - RNACBST-10
  'rainor-usb-c-to-usb-c-cable-2m': [
    {
      title: 'General',
      items: [
        { label: 'Model Number', value: 'RNACBST-10' },
        { label: 'Brand', value: 'RAINOR' },
        { label: 'Type', value: 'Fast Charging & Data Sync Cable' },
        { label: 'Cable Type', value: 'Non Detachable Cable' },
      ],
    },
    {
      title: 'Power Specifications',
      items: [
        { label: 'Output Capacity', value: '65W Maximum Fast Charging' },
        { label: 'Output Current', value: '3.25A' },
        { label: 'Charging Technology', value: 'Quick Charge' },
      ],
    },
    {
      title: 'Connectivity',
      items: [
        { label: 'Connector Type', value: 'USB-A to USB Type-C' },
        { label: 'Cable Length', value: '1000mm (1 Meter)' },
        { label: 'Data Sync', value: 'High-Speed Data Transmission' },
      ],
    },
    {
      title: 'Safety Features',
      items: [
        { label: 'Protection System', value: ['Megathermal Protection', 'Overcharging Protection', 'Short Circuit Protection', 'Overload & Over Voltage Protection'] },
        { label: 'Material', value: 'Premium PVC Insulation' },
        { label: 'Connector Build', value: 'Reinforced Connectors' },
      ],
    },
    {
      title: 'Compatibility',
      items: [
        { label: 'Suitable Device', value: 'Mobile Phones, Tablets, Earbuds' },
        { label: 'Designed For', value: ['Android Smartphones', 'Tablets', 'Earbuds', 'USB-C Devices'] },
      ],
    },
    {
      title: 'Physical Specifications',
      items: [
        { label: 'Dimensions (L × W × H)', value: '12 × 8 × 2 cm (Package)' },
        { label: 'Cable Length', value: '1 Meter' },
      ],
    },
    {
      title: 'Warranty & Support',
      items: [
        { label: 'Domestic Warranty', value: '3 Months' },
        { label: 'Covered in Warranty', value: 'Manufacturing Defects' },
        { label: 'Not Covered in Warranty', value: 'Physical Damage, Water Damage' },
      ],
    },
    {
      title: 'In The Box',
      items: [
        { label: 'Package Contents', value: ['1 × Fast Charging Data Cable (65W)'] },
      ],
    },
  ],

  // 120W Type-C to Type-C Cable - RNACBST-07
  'rainor-4-in-1-multi-cable': [
    {
      title: 'General',
      items: [
        { label: 'Model Number', value: 'RNACBST-07' },
        { label: 'Brand', value: 'RAINOR' },
        { label: 'Type', value: 'Super Fast Charging Cable' },
        { label: 'Cable Type', value: 'Non Detachable Cable' },
      ],
    },
    {
      title: 'Power Specifications',
      items: [
        { label: 'Power Rating', value: '120W Maximum Fast Charging' },
        { label: 'Output Current', value: '6A' },
        { label: 'Charging Technology', value: 'Quick Charge' },
      ],
    },
    {
      title: 'Connectivity',
      items: [
        { label: 'Connector Type', value: 'USB-C to USB-C' },
        { label: 'Cable Length', value: '1000mm (1 Meter)' },
        { label: 'Data Sync', value: 'Ultra-Stable Data Transmission' },
      ],
    },
    {
      title: 'Build Quality',
      items: [
        { label: 'Exterior Material', value: 'Premium Braided Nylon' },
        { label: 'Connector Material', value: 'Reinforced Aluminium-Style Connectors' },
        { label: 'Heat Resistance', value: 'Heat Resistant Design' },
        { label: 'Durability', value: 'Exceptional Long-lasting Performance' },
      ],
    },
    {
      title: 'Compatibility',
      items: [
        { label: 'Suitable Device', value: 'Smartphones, Tablets, Laptops' },
        { label: 'Designed For', value: ['USB-C Smartphones', 'Tablets', 'Laptops', 'Power Banks', 'Accessories'] },
      ],
    },
    {
      title: 'Physical Specifications',
      items: [
        { label: 'Dimensions (L × W × H)', value: '12 × 8 × 2 cm (Package)' },
        { label: 'Cable Length', value: '1 Meter' },
      ],
    },
    {
      title: 'Warranty & Support',
      items: [
        { label: 'Warranty', value: '3 Months' },
        { label: 'Covered in Warranty', value: 'Manufacturing Defects' },
        { label: 'Not Covered in Warranty', value: 'Physical Damage, Water Damage' },
      ],
    },
    {
      title: 'In The Box',
      items: [
        { label: 'Package Contents', value: ['1 × Fast Charging Cable (120W)'] },
      ],
    },
  ],

  // 27W Lightning Cable - RNACBST-09
  'rainor-usb-c-to-lightning-cable-2m': [
    {
      title: 'General',
      items: [
        { label: 'Model Number', value: 'RNACBST-09' },
        { label: 'Brand', value: 'RAINOR' },
        { label: 'Type', value: 'Fast Charging Cable' },
        { label: 'Cable Type', value: 'Lightning Cable (Non Detachable)' },
      ],
    },
    {
      title: 'Power Specifications',
      items: [
        { label: 'Maximum Output', value: '27W Fast Charging' },
        { label: 'Output Current', value: '1.35A' },
        { label: 'Charging Technology', value: 'Quick Charge' },
      ],
    },
    {
      title: 'Connectivity',
      items: [
        { label: 'Connector Type', value: 'USB-C to Lightning' },
        { label: 'Cable Length', value: '1000mm (1 Meter)' },
        { label: 'Data Transmission', value: 'Fast Data Transmission' },
      ],
    },
    {
      title: 'Build Quality',
      items: [
        { label: 'Material', value: 'Premium TPE Material' },
        { label: 'Design', value: 'Tangle-Free Construction' },
        { label: 'Flexibility', value: 'Excellent Flexibility & Durability' },
        { label: 'Heat Management', value: 'Reduced Heat Generation' },
      ],
    },
    {
      title: 'Compatibility',
      items: [
        { label: 'Suitable Device', value: 'Lightning Compatible Devices' },
        { label: 'Designed For', value: ['Lightning Smartphones', 'Earbuds', 'Accessories'] },
      ],
    },
    {
      title: 'Physical Specifications',
      items: [
        { label: 'Dimensions (L × W × H)', value: '12 × 8 × 2 cm (Package)' },
        { label: 'Cable Length', value: '1 Meter' },
      ],
    },
    {
      title: 'Warranty & Support',
      items: [
        { label: 'Warranty', value: '3 Months' },
        { label: 'Covered in Warranty', value: 'Manufacturing Defects' },
        { label: 'Not Covered in Warranty', value: 'Physical Damage, Water Damage' },
      ],
    },
    {
      title: 'In The Box',
      items: [
        { label: 'Package Contents', value: ['1 × Fast Charging Data Cable (27W)'] },
      ],
    },
  ],

  // 65W Type-C to Type-C Cable - RNACBST-11
  'rainor-usb-a-to-usb-c-cable-2m': [
    {
      title: 'General',
      items: [
        { label: 'Model Number', value: 'RNACBST-11' },
        { label: 'Brand', value: 'RAINOR' },
        { label: 'Type', value: 'Fast Charging Cable' },
        { label: 'Cable Type', value: 'Type-C to Type-C (Non Detachable)' },
      ],
    },
    {
      title: 'Power Specifications',
      items: [
        { label: 'Power Output', value: '65W Maximum' },
        { label: 'Output Current', value: '3.25A' },
        { label: 'Charging Technology', value: 'Quick Charge' },
      ],
    },
    {
      title: 'Connectivity',
      items: [
        { label: 'Connector Type', value: 'USB-C to USB-C' },
        { label: 'Cable Length', value: '1000mm (1 Meter)' },
        { label: 'Data Sync', value: 'High-Speed Data Synchronization' },
      ],
    },
    {
      title: 'Build Quality',
      items: [
        { label: 'Material', value: 'Premium PVC Construction' },
        { label: 'Finish', value: 'Soft-Touch White Finish' },
        { label: 'Connector Design', value: 'Reinforced Connectors' },
        { label: 'Flexibility', value: 'Durable Flexible Design' },
      ],
    },
    {
      title: 'Safety Features',
      items: [
        { label: 'Protection', value: 'Multi-Layer Safety Design' },
        { label: 'Insulation', value: 'Premium Durable Insulation' },
        { label: 'Charging Stability', value: 'Stable Charging Speeds' },
      ],
    },
    {
      title: 'Compatibility',
      items: [
        { label: 'Suitable Device', value: 'Smartphones, Tablets, Power Banks' },
        { label: 'Designed For', value: ['USB-C Smartphones', 'Tablets', 'Accessories'] },
      ],
    },
    {
      title: 'Physical Specifications',
      items: [
        { label: 'Dimensions (L × W × H)', value: '12 × 8 × 2 cm (Package)' },
        { label: 'Cable Length', value: '1 Meter' },
      ],
    },
    {
      title: 'Warranty & Support',
      items: [
        { label: 'Warranty', value: '3 Months' },
        { label: 'Covered in Warranty', value: 'Manufacturing Defects' },
        { label: 'Not Covered in Warranty', value: 'Physical Damage, Water Damage' },
      ],
    },
    {
      title: 'In The Box',
      items: [
        { label: 'Package Contents', value: ['1 × Fast Charging Cable (65W)'] },
      ],
    },
  ],
};

export default function ProductSpecifications({ productSlug, productName }: ProductSpecificationsProps) {
  const specs = specificationsData[productSlug];

  if (!specs || specs.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
        <h2 className="text-2xl font-semibold text-gray-900">Technical Specifications</h2>
        <p className="text-sm text-gray-600 mt-1">{productName}</p>
      </div>

      {/* Specifications Sections - 2 Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
        {specs.map((section, sectionIndex) => (
          <div key={sectionIndex} className="border border-gray-200 rounded-lg p-5">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">{section.title}</h3>
            <div className="space-y-3">
              {section.items.map((item, itemIndex) => (
                <div key={itemIndex}>
                  <div className="text-sm font-medium text-gray-700 mb-1">{item.label}</div>
                  <div>
                    {Array.isArray(item.value) ? (
                      <ul className="space-y-1">
                        {item.value.map((val, valIndex) => (
                          <li key={valIndex} className="flex items-start gap-2 text-sm text-gray-900">
                            <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                            <span>{val}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-900">{item.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Note */}
      <div className="bg-blue-50 border-t border-blue-200 px-6 py-4">
        <p className="text-sm text-gray-700">
          <strong className="font-semibold">Note:</strong> Specifications are subject to change without prior notice. For the most accurate information, please contact our support team.
        </p>
      </div>
    </div>
  );
}
