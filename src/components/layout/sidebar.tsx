import React from 'react';
import Link from 'next/link';

const Sidebar = () => {
  return (
    <aside className="w-64 bg-gray-100 h-screen !important">
      <div className="p-4">
        <h1 className="text-2xl font-bold">Juniper Maintenance</h1>
      </div>
      <nav className="p-4">
        <ul>
          <li>
            <Link href="/app">
              <a className="block py-2 px-4 hover:bg-gray-200">Dashboard</a>
            </Link>
          </li>
          <li>
            <Link href="/app/devices">
              <a className="block py-2 px-4 hover:bg-gray-200">Devices</a>
            </Link>
          </li>
          <li>
            <Link href="/app/auth/signin">
              <a className="block py-2 px-4 hover:bg-gray-200">Login</a>
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;