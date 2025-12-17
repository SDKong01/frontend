import GreenBackground from "@/components/layouts/GreenBackground";

const ReportLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <GreenBackground>
      <div className="max-w-4xl mx-auto py-8">{children}</div>
    </GreenBackground>
  );
};

export default ReportLayout;
