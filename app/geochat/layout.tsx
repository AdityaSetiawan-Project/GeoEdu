export default function GeoChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Layout khusus geochat: tidak ada footer dan main tidak flex-grow
  // agar halaman tidak melebihi viewport
  return <>{children}</>;
}
