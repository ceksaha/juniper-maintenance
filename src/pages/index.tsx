import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      const user = JSON.parse(userStr);
      // Redirect based on role
      if (user.role === 'manager') {
        router.push('/dashboard/manager');
      } else {
        router.push('/dashboard/engineer');
      }
    } else {
      // Not logged in, go to login page
      router.push('/login');
    }
  }, [router]);

  return <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>;
}