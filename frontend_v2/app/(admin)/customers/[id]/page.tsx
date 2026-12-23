import AccountContent from "@/components/layout/account-content";
import CustomerPage from "@/features/customer/presentation/CustomerPage";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AccountContent><CustomerPage id={Number(id)} /></AccountContent>;
}
