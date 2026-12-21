import KycLivenessForm from "@/components/user/kyc/KycLivenessForm";

export default function KYCLivenessPage() {
  return (
    <section className="mx-auto max-w-142 rounded-2xl border border-gray-100 bg-neutral-400 p-8">
      <div className="space-y-2">
        <h1 className="text-xl font-semibold text-black md:text-2xl">
          Liveness Verification
        </h1>
        <p className="text-sm text-grey-800 md:text-base">
          Upload or record a short selfie video to complete your KYC
          verification.
        </p>
      </div>
      <KycLivenessForm />
    </section>
  );
}
