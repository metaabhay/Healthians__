import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function FamilyRedirectPage() {
  redirect('/dashboard/family');
}
