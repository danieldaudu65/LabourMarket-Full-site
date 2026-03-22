import React from "react";
import { motion } from "framer-motion";
import { Shield, Info, Lock, UserCheck } from "lucide-react";

const Privacy = () => {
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
              <Shield className="text-blue-600 w-8 h-8" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
          <p className="text-sm text-gray-500 mt-1">
            Effective Date:{" "}
            <span className="font-medium text-gray-700">01/10/2025</span>
          </p>
          <p className="text-gray-600 mt-4 max-w-lg mx-auto">
            Welcome to{" "}
            <span className="font-semibold text-blue-700">LabourMarket</span> —
            a platform connecting clients with skilled professionals. Your
            privacy matters to us, and this policy outlines how we handle your
            data responsibly.
          </p>
        </div>

        <hr className="border-gray-200 mb-8" />

        <div className="space-y-10 text-gray-700 text-[15px] leading-relaxed">
          {/* Section 1 */}
          <Section
            title="1. Information We Collect"
            icon={<Info className="text-blue-600 w-5 h-5" />}
          >
            <ul className="list-disc list-inside space-y-2">
              <li>
                <strong>Personal Information:</strong> Name, email, password
                (encrypted), and location.
              </li>
              <li>
                <strong>Account Data:</strong> Profile photo, preferences, and
                account activity.
              </li>
              <li>
                <strong>Device & Usage Data:</strong> IP, OS, device ID, and app
                activity.
              </li>
              <li>
                <strong>Communications:</strong> Messages and support requests.
              </li>
              <li>
                <strong>Cookies:</strong> For usage analytics and experience
                personalization.
              </li>
            </ul>
          </Section>

          <Section title="2. How We Use Your Information">
            <ul className="list-disc list-inside space-y-2">
              <li>Operate, maintain, and improve our services.</li>
              <li>Personalize user experience and content.</li>
              <li>Enable transactions and communication between users.</li>
              <li>Prevent fraud, maintain security, and ensure compliance.</li>
              <li>Send updates, service notices, and promotional messages.</li>
            </ul>
          </Section>

          <Section title="3. Sharing of Information">
            <p>
              We share data only when necessary — for example, connecting users
              with Artisans or when required by law. We{" "}
              <strong>never sell</strong> your personal information.
            </p>
          </Section>

          <Section title="4. Data Retention">
            <p>
              We retain your information only for as long as needed to fulfill
              our services and legal obligations. Afterwards, your data is
              securely deleted or anonymized.
            </p>
          </Section>

          <Section
            title="5. Your Rights"
            icon={<UserCheck className="text-green-600 w-5 h-5" />}
          >
            <ul className="list-disc list-inside space-y-2">
              <li>Access, correct, or delete your data.</li>
              <li>Opt out of marketing communications.</li>
              <li>Manage privacy preferences in your account.</li>
              <li>Request permanent deletion of your account.</li>
            </ul>
          </Section>

          <Section
            title="6. Security"
            icon={<Lock className="text-indigo-600 w-5 h-5" />}
          >
            <p>
              We implement modern security measures to protect your data.
              However, no digital transmission is completely risk-free — please
              use our platform responsibly.
            </p>
          </Section>

          <Section title="7. Children’s Privacy">
            <p>
              LabourMarket is not intended for children under 13. We do not
              knowingly collect or store their information.
            </p>
          </Section>

          <Section title="8. International Data (GDPR & Global Laws)">
            <p>
              For users in Nigeria or other regions with strict data protection
              laws, your data may be processed outside your country. We follow
              applicable regulations to ensure compliance and protection.
            </p>
          </Section>

          <Section title="9. Policy Updates">
            <p>
              We may revise this policy occasionally. The most recent version
              will always be available here, with the updated date clearly
              stated.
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

export default Privacy;
