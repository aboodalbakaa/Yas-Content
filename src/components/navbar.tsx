import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import NavbarClient from './navbar-client';

export default async function Navbar() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    return (
        <NavbarClient user={user} />
    );
}
