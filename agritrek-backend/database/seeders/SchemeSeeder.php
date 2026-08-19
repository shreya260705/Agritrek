<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Scheme;

class SchemeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        Scheme::truncate(); // Clear existing schemes

        $schemes = [
            [
                'title' => 'PM-Kisan Samman Nidhi (PM-KISAN)',
                'provider' => 'Central Government',
                'type' => 'Financial Support',
                'description' => 'A central sector scheme providing direct income support of ₹6,000 per year to all landholding farmer families across the country to supplement their financial needs for procuring various inputs.',
                'eligibility' => [
                    'Must own cultivable land',
                    'Not applicable to institutional land holders',
                    'Not applicable to individuals paying income tax'
                ],
                'benefits' => [
                    '₹6,000 per year in three equal installments',
                    'Direct Benefit Transfer (DBT) to bank account'
                ],
                'application_process' => [
                    'Verify your land details with Super Admin',
                    'Upload the necessary documents',
                    'Wait for application review',
                    'Receive DBT upon approval'
                ],
                'required_documents' => [
                    'Aadhar Card',
                    'Land Ownership Certificate',
                    'Bank Passbook'
                ],
                'budget_allocation' => 75000000000,
                'status' => 'active',
                'deadline_date' => '2027-12-31'
            ],
            [
                'title' => 'Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)',
                'provider' => 'Central Government',
                'type' => 'Irrigation',
                'description' => 'Formulated with the vision of extending the coverage of irrigation and improving water use efficiency (Per Drop More Crop) in a focused manner with end-to-end solutions.',
                'eligibility' => [
                    'Farmers possessing agricultural land',
                    'Priority given to drought-prone areas'
                ],
                'benefits' => [
                    'Subsidy for micro-irrigation (Drip & Sprinkler)',
                    'Water conservation infrastructure support'
                ],
                'application_process' => [
                    'Obtain land verification',
                    'Submit quotation for micro-irrigation system',
                    'Inspection by Field Officer',
                    'Subsidy release post-installation'
                ],
                'required_documents' => [
                    'Aadhar Card',
                    'Land Records (7/12 extract)',
                    'Quotation from Authorized Dealer'
                ],
                'budget_allocation' => 50000000000,
                'status' => 'active',
                'deadline_date' => '2026-03-31'
            ],
            [
                'title' => 'Soil Health Card Scheme',
                'provider' => 'Ministry of Agriculture',
                'type' => 'Resource Management',
                'description' => 'Aims at promoting soil test-based and balanced use of fertilizers to enable farmers to realize higher yields at lower cost. Provides information on nutrient status of soil along with recommendations on appropriate dosage.',
                'eligibility' => [
                    'All farmers across India',
                    'Valid agricultural land'
                ],
                'benefits' => [
                    'Free soil testing every 2 years',
                    'Personalized crop nutrient recommendations',
                    'Improved crop yield'
                ],
                'application_process' => [
                    'Register land details',
                    'Request soil sample collection',
                    'Drone/Field Ops collects sample',
                    'Receive digital Soil Health Card'
                ],
                'required_documents' => [
                    'Aadhar Card',
                    'Land Registration Copy'
                ],
                'budget_allocation' => 1500000000,
                'status' => 'active',
                'deadline_date' => null
            ],
            [
                'title' => 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
                'provider' => 'Central Government',
                'type' => 'Crop Insurance',
                'description' => 'Provides a comprehensive insurance cover against failure of the crop thus helping in stabilizing the income of the farmers and encouraging them for adoption of innovative practices.',
                'eligibility' => [
                    'All farmers growing notified crops in notified areas',
                    'Sharecroppers and tenant farmers are eligible'
                ],
                'benefits' => [
                    'Low premium rates (2% Kharif, 1.5% Rabi)',
                    'Full insured amount without capping',
                    'Protection against natural calamities'
                ],
                'application_process' => [
                    'Verify crop details on Agri-Trek',
                    'Pay premium amount',
                    'In case of crop loss, report within 72 hours',
                    'Claim disbursed after assessment'
                ],
                'required_documents' => [
                    'Aadhar Card',
                    'Sowing Certificate',
                    'Bank Account Details'
                ],
                'budget_allocation' => 160000000000,
                'status' => 'active',
                'deadline_date' => '2026-12-31'
            ],
            [
                'title' => 'National Agriculture Market (e-NAM)',
                'provider' => 'Ministry of Agriculture',
                'type' => 'Market Access',
                'description' => 'A pan-India electronic trading portal which networks the existing APMC mandis to create a unified national market for agricultural commodities.',
                'eligibility' => [
                    'Registered farmers',
                    'Farmers producing marketable surplus'
                ],
                'benefits' => [
                    'Transparent auction process',
                    'Access to larger markets and better price discovery',
                    'Direct online payment to farmers'
                ],
                'application_process' => [
                    'Register as a Farmer on e-NAM',
                    'Upload Mandi records',
                    'Get market access credentials'
                ],
                'required_documents' => [
                    'Aadhar Card',
                    'Bank Passbook',
                    'Mandi Registration (optional)'
                ],
                'budget_allocation' => 2000000000,
                'status' => 'active',
                'deadline_date' => null
            ],
            [
                'title' => 'Kisan Credit Card (KCC)',
                'provider' => 'RBI & NABARD',
                'type' => 'Credit Support',
                'description' => 'Aims to provide adequate and timely credit support from the banking system under a single window with flexible and simplified procedure to the farmers for their cultivation and other needs.',
                'eligibility' => [
                    'All farmers (individuals/joint borrowers)',
                    'Tenant farmers, oral lessees & sharecroppers',
                    'Self Help Groups (SHGs)'
                ],
                'benefits' => [
                    'Credit limit up to ₹3 lakh at reduced interest rates',
                    'Flexible repayment options',
                    'Insurance cover for accidental death or permanent disability'
                ],
                'application_process' => [
                    'Apply via Agri-Trek portal',
                    'Bank reviews land holding and credit history',
                    'KCC issued upon approval'
                ],
                'required_documents' => [
                    'Aadhar Card',
                    'PAN Card',
                    'Land Records',
                    'Passport Size Photos'
                ],
                'budget_allocation' => 250000000000,
                'status' => 'active',
                'deadline_date' => '2030-01-01'
            ],
            [
                'title' => 'Paramparagat Krishi Vikas Yojana (PKVY)',
                'provider' => 'Ministry of Agriculture',
                'type' => 'Organic Farming',
                'description' => 'Promotes organic farming through a cluster approach. Aims to build capacity of farmers through training and certification to tap domestic and export markets.',
                'eligibility' => [
                    'Must form clusters of 50 or more farmers',
                    'Minimum 50 acres of land per cluster'
                ],
                'benefits' => [
                    '₹50,000 per hectare for 3 years',
                    'Financial assistance for organic inputs',
                    'Support for branding and marketing'
                ],
                'application_process' => [
                    'Form a cluster with nearby farmers',
                    'Submit cluster details and organic intent',
                    'Field officer verification',
                    'Receive certification and grant'
                ],
                'required_documents' => [
                    'Aadhar Card',
                    'Cluster Membership Proof',
                    'Land Documents'
                ],
                'budget_allocation' => 10000000000,
                'status' => 'active',
                'deadline_date' => '2028-03-31'
            ],
            [
                'title' => 'Sub-Mission on Agricultural Mechanization (SMAM)',
                'provider' => 'Central Government',
                'type' => 'Equipment Subsidy',
                'description' => 'Aims at increasing the reach of farm mechanization to small and marginal farmers and to regions where availability of farm power is low, offsetting adverse economies of scale.',
                'eligibility' => [
                    'Small and marginal farmers',
                    'Women farmers get priority'
                ],
                'benefits' => [
                    'Up to 50-80% subsidy on procurement of farm machinery',
                    'Establishment of Custom Hiring Centres (CHCs)',
                    'High-tech hub for expensive equipment'
                ],
                'application_process' => [
                    'Select required machinery',
                    'Submit invoice from authorized dealer',
                    'Wait for admin verification',
                    'Subsidy credited to dealer/farmer'
                ],
                'required_documents' => [
                    'Aadhar Card',
                    'Dealer Quotation',
                    'Land Ownership Proof',
                    'Bank Passbook'
                ],
                'budget_allocation' => 8000000000,
                'status' => 'active',
                'deadline_date' => '2026-12-31'
            ]
        ];

        foreach ($schemes as $scheme) {
            Scheme::create($scheme);
        }
    }
}
