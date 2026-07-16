export default function KioskLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The kiosk layout forces a 100vw/100vh container, hides overflow, and disables text selection
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-black text-white select-none">
      {children}
    </div>
  );
}
