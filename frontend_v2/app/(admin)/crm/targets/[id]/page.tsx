import AccountContent from "@/components/layout/account-content";
import TargetPage from "@/features/target/presentation/TargetPage";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AccountContent><TargetPage id={Number(id)} /></AccountContent>;
}
