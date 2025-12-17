export default function BlueBackground({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 via-blue-50 to-white w-full h-full">
      {children}
    </div>
  );
}