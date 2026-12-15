import {redirect} from 'next/navigation';
import {identity} from '@/lib/auth';
import {StaffLogin} from '@/components/staff-login';
export const metadata={title:'Staff sign-in',robots:{index:false,follow:false}};
// The Next Chapter team's own sign-in page. Staff go straight to the admin;
// a signed-in customer is told this page is for staff only.
export default async function Page(){
 const user=await identity();
 if(user&&user.role!=='CUSTOMER')redirect('/admin');
 return <StaffLogin signedInAs={user?.email||null}/>;
}
