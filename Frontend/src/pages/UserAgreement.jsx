import React from "react";
import { motion } from "framer-motion";
import { FileText, User, Lock, Gavel, ShieldAlert } from "lucide-react";

const UserAgreement = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-3xl mx-auto bg-white shadow-lg rounded-2xl p-8 sm:p-10 border border-gray-100"
      >
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex justify-center mb-3">
            <div className="bg-blue-100 p-3 rounded-full">
              <FileText className="text-blue-600 w-8 h-8" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">User Agreement</h1>
          <p className="text-sm text-gray-500 mt-1">
            Effective Date:{" "}
            <span className="font-medium text-gray-700">01/10/2025</span>
          </p>
          <p className="text-gray-600 mt-4 max-w-lg mx-auto">
            Welcome to{" "}
            <span className="font-semibold text-blue-700">LabourMarket</span> —
            a platform connecting users with skilled professionals ("Artisans").
            By using our app or website, you agree to the following terms and
            conditions.
          </p>
        </div>

        <hr className="border-gray-200 mb-8" />

        <div className="space-y-10 text-gray-700 text-[15px] leading-relaxed">
          {/* Section 1 */}
          <Section
            title="1. Account Creation and Use"
            icon={<User className="text-blue-600 w-5 h-5" />}
          >
            <ul className="list-disc list-inside space-y-2">
              <li>
                You must be at least 18 years old or have legal parental consent
                if under 18.
              </li>
              <li>
                Provide accurate and complete information when creating your
                account (as a User or Artisan).
              </li>
              <li>
                You are responsible for maintaining the security of your
                password and account.
              </li>
              <li>Do not create multiple accounts or use false information.</li>
            </ul>
          </Section>

          <Section title="2. User Types">
            <p>LabourMarket has two types of users:</p>
            <ul className="list-disc list-inside mt-2 space-y-2">
              <li>
                <strong>Regular Users:</strong> Individuals seeking services
                (e.g., cleaning, plumbing).
              </li>
              <li>
                <strong>Artisans:</strong> Skilled professionals offering their
                services.
              </li>
            </ul>
            <p className="mt-2">
              Each user type has different responsibilities and permissions.
              Select your appropriate role when registering.
            </p>
          </Section>

          <Section
            title="3. Intellectual Property"
            icon={<Lock className="text-indigo-600 w-5 h-5" />}
          >
            <ul className="list-disc list-inside space-y-2">
              <li>
                All content and features of LabourMarket belong to or are
                licensed to LabourMarket.
              </li>
              <li>
                You may not copy, modify, or distribute any content without
                written consent.
              </li>
            </ul>
          </Section>

          <Section title="4. User Conduct">
            <ul className="list-disc list-inside space-y-2">
              <li>Use LabourMarket lawfully and ethically.</li>
              <li>
                Do not post or share misleading, harmful, or offensive content.
              </li>
              <li>Avoid harassment, abuse, or spam of any kind.</li>
            </ul>
          </Section>

          <Section
            title="5. Prohibited Activities"
            icon={<ShieldAlert className="text-red-600 w-5 h-5" />}
          >
            <p>You may not engage in the following:</p>
            <ul className="list-disc list-inside mt-2 space-y-2">
              <li>Use the platform for illegal or fraudulent activities.</li>
              <li>Misrepresent your identity, skills, or experience.</li>
              <li>Interfere with platform operations or security systems.</li>
              <li>Attempt to bypass or exploit any system vulnerabilities.</li>
            </ul>
          </Section>

          <Section title="6. Termination of Account">
            <ul className="list-disc list-inside space-y-2">
              <li>
                We reserve the right to suspend or terminate your account for
                violations of these terms.
              </li>
              <li>
                You may delete your account anytime via “Settings” or by
                contacting support.
              </li>
            </ul>
          </Section>

          <Section title="7. Disclaimers and Limitations">
            <p>
              LabourMarket is provided “as is” without warranties of any kind.
              You use the platform at your own risk. LabourMarket is not liable
              for any damages, losses, or disputes arising from user activities
              or third-party interactions.
            </p>
          </Section>

          <Section
            title="8. Governing Law"
            icon={<Gavel className="text-gray-800 w-5 h-5" />}
          >
            <p>
              This Agreement is governed by the laws of{" "}
              <span className="font-medium">Nigeria</span>. You agree to submit
              any disputes to the exclusive jurisdiction of courts in that
              location.
            </p>
          </Section>

          <Section title="9. Changes to This Agreement">
            <p>
              We may update these terms from time to time. Continued use of
              LabourMarket after any updates signifies your acceptance of the
              new terms.
            </p>
          </Section>

          <Section title="10. Contact Us">
            <p>
              <strong>LabourMarket Support Team</strong> <br />
              Email:{" "}
              <a
                href="mailto:support@labourmarket.org"
                className="text-blue-600 underline"
              >
                support@labourmarket.org
              </a>{" "}
              <br />
              Website:{" "}
              <a
                href="https://www.labourmarket.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                www.labourmarket.org
              </a>
            </p>
          </Section>
        </div>
      </motion.div>
    </div>
  );
};

// Reusable section component
const Section = ({ title, children, icon }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    viewport={{ once: true }}
  >
    <div className="flex items-center gap-2 mb-3">
      {icon && <span>{icon}</span>}
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
    </div>
    <div className="text-gray-700">{children}</div>
  </motion.div>
);

export default UserAgreement;
