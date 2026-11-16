import {createHmac,timingSafeEqual} from 'node:crypto';
import type {Order,State} from './types';
import {mutateState} from './store';
export function cashfreeMode(){return process.env.CASHFREE_ENV==='production'?'production':'sandbox';}
export function cashfreeConfigured(){return Boolean(process.env.CASHFREE_CLIENT_ID&&process.env.CASHFREE_CLIENT_SECRET&&['sandbox','production'].includes(process.env.CASHFREE_ENV||'')&&process.env.NEXT_PUBLIC_SITE_URL);}
async function request(path:string,body?:unknown,id?:string){
 if(!cashfreeConfigured())throw Error('Cashfree payments are not configured.');
 const response=await fetch(`${cashfreeMode()==='production'?'https://api.cashfree.com':'https://sandbox.cashfree.com'}/pg${path}`,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','x-api-version':'2025-01-01','x-client-id':process.env.CASHFREE_CLIENT_ID!,'x-client-secret':process.env.CASHFREE_CLIENT_SECRET!,...(id?{'x-idempotency-key':id}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error('Cashfree could not complete this request. Please retry or contact us with your order reference.');
 return response.json();
}
export function validCashfreeSignature(raw:string,timestamp:string,signature:string,secret:string){
 if(!timestamp||!signature)return false;
 const expected=createHmac('sha256',secret).update(timestamp+raw).digest('base64');
 const actual=Buffer.from(signature);const wanted=Buffer.from(expected);
 return actual.length===wanted.length&&timingSafeEqual(actual,wanted);
}
export function applyCashfreePayment(state:State,id:string,remote:{order_id:string;order_status:string;order_amount:number;order_currency:string}){
 const order=state.orders.find(o=>o.id===id&&o.payment==='cashfree');
 if(!order||remote.order_id!==id)throw Error('Unknown Cashfree order.');
 if(remote.order_currency!=='INR'||Math.round(remote.order_amount*100)!==order.total)throw Error('Payment amount mismatch.');
 if(remote.order_status!=='PAID')return order;
 if(['Cancelled','Refunded'].includes(order.status))throw Error('This payment requires manual review.');
 if(order.status==='Awaiting payment')order.status='Paid';
 order.paymentId=`cashfree:${id}`;
 return {...order};
}
export async function verifyCashfree(order:Order){
 const remote=await request(`/orders/${encodeURIComponent(order.id)}`);
 return mutateState(s=>applyCashfreePayment(s,order.id,remote));
}
export async function prepareCashfree(order:Order){
 if(order.payment==='cashfree'&&order.status==='Paid')return {order,cashfreeMode:cashfreeMode()};
 if(order.payment!=='cashfree'||order.status!=='Awaiting payment')throw Error('This order is not awaiting Cashfree payment.');
 const base=new URL(process.env.NEXT_PUBLIC_SITE_URL!).origin;
 const remote=await request('/orders',{order_id:order.id,order_amount:order.total/100,order_currency:'INR',customer_details:{customer_id:order.id,customer_name:order.address.name,customer_email:order.address.email,customer_phone:order.address.phone},order_meta:{return_url:`${base}/order/${order.id}?token=${order.token}`,notify_url:`${base}/api/payments/cashfree/webhook`}},order.id);
 if(remote.order_id!==order.id||Math.round(remote.order_amount*100)!==order.total||remote.order_currency!=='INR')throw Error('Payment amount mismatch.');
 if(remote.order_status==='PAID')return {order:await verifyCashfree(order),cashfreeMode:cashfreeMode()};
 if(!remote.payment_session_id||remote.order_status!=='ACTIVE')throw Error('This payment session is unavailable. Contact us with your order reference.');
 return {order,paymentSessionId:remote.payment_session_id,cashfreeMode:cashfreeMode()};
}
