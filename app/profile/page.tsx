import { Suspense } from 'react';
import Profile from './Profile';
export const metadata = { title: 'Profile' };
export default function Page() { return <Suspense><Profile /></Suspense>; }
