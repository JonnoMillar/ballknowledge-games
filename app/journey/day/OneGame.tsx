'use client';
import dynamic from 'next/dynamic';

const Day = dynamic(() => import('./Day'), { ssr: false });
export default function OneGame() { return <Day />; }
