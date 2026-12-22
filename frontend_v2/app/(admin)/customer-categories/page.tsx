import AccountContent from "@/components/layout/account-content";
import CustomerPage from "@/features/customer/presentation/CustomerPage";

export default function Page() {
  return <AccountContent><CustomerPage category /></AccountContent>;
}
