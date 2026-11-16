import type {Metadata} from 'next';
import {Collection} from '@/components/home';
export const metadata:Metadata={title:'The collection',description:'Chapter 01 from Next Chapter: every look, from a green brocade corset to a painted sunflower dress.',alternates:{canonical:'/shop'}};
export default function Page(){return <Collection/>;}
