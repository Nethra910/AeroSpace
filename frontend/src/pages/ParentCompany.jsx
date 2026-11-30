import Section from "../components/ui/Section";
import { AerospaceLogo } from "../components/brand/Logos";

function ParentCompany() {
  return (
    <Section
      number="08"
      eyebrow="About Us"
      title="Corporate Details"
      description="MANI Aerospace is a division of MANI MARKET PRIVATE LIMITED, an Indian private limited company registered in Andhra Pradesh, India."
      className="min-h-screen bg-space-950"
    >
      <div className="mt-16 grid gap-12 border-y border-white/10 py-10 md:grid-cols-[1fr_1.4fr]">
        <div>
          <AerospaceLogo className="max-w-md" />
        </div>

        <div>
          <h2 className="mb-4 text-2xl font-semibold text-ink">
            MANI MARKET PRIVATE LIMITED
          </h2>

          <p className="leading-8 text-muted mb-6">
            MANI Aerospace operates as an aerospace division of MANI MARKET
            PRIVATE LIMITED, representing the company's presence in the
            aerospace sector.
          </p>

          <div className="space-y-4 text-muted leading-7">
            <div>
              <span className="text-ink font-medium">
                Corporate Identity Number (CIN):
              </span>
              <p>U58130AP2026PTC127065</p>
            </div>

            <div>
              <span className="text-ink font-medium">
                GST Identification Number:
              </span>
              <p>37AAVCM2351A1ZI</p>
            </div>

            <div>
              <span className="text-ink font-medium">Registered Office:</span>
              <p>
                Kuntinavalasa Village, Mentada Mandal, Vizianagaram District,
                Andhra Pradesh – 535580, India.
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <h3 className="mb-4 text-xl font-semibold text-ink">
              Board of Directors
            </h3>

            <div className="space-y-5">
              <div>
                <p className="text-ink font-medium">Nangireddy Pydipu Naidu</p>
                <p className="text-sm text-muted">Director · DIN: 11840077</p>
                <p className="text-sm text-muted">Appointed: 21 July 2026</p>
              </div>

              <div>
                <p className="text-ink font-medium">Nangireddy Manikanta</p>
                <p className="text-sm text-muted">Director · DIN: 11840076</p>
                <p className="text-sm text-muted">Appointed: 21 July 2026</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

export default ParentCompany;
