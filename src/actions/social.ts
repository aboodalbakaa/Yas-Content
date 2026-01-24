'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function toggleFollow(targetUserId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Not authenticated');
    }

    // Check if already following
    const { data: existingFollow } = await supabase
        .from('follows')
        .select('*')
        .eq('follower_id', user.id)
        .eq('following_id', targetUserId)
        .single();

    if (existingFollow) {
        // Unfollow
        await supabase
            .from('follows')
            .delete()
            .eq('follower_id', user.id)
            .eq('following_id', targetUserId);
    } else {
        // Follow
        await supabase
            .from('follows')
            .insert({
                follower_id: user.id,
                following_id: targetUserId,
            });
    }

    revalidatePath(`/creators/${targetUserId}`);
    return !existingFollow; // Returns true if now following, false if unfollowed
}

export async function getFollowStatus(targetUserId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return false;

    const { data } = await supabase
        .from('follows')
        .select('created_at')
        .eq('follower_id', user.id)
        .eq('following_id', targetUserId)
        .single();

    return !!data;
}

export async function startConversation(targetUserId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('Not authenticated');

    // 1. Check if conversation already exists
    // This is a bit complex in SQL-lite queries, checking intersection of participants
    // For simplicity MVP: fetch all my conversations, check if target is in them.

    const { data: myConvos } = await supabase
        .from('conversation_participants')
        .select('conversation_id')
        .eq('user_id', user.id);

    if (myConvos && myConvos.length > 0) {
        const convoyIds = myConvos.map(c => c.conversation_id);

        const { data: existing } = await supabase
            .from('conversation_participants')
            .select('conversation_id')
            .eq('user_id', targetUserId)
            .in('conversation_id', convoyIds)
            .single();

        if (existing) {
            return existing.conversation_id;
        }
    }

    // 2. Create new conversation
    const { data: newConvo, error: createError } = await supabase
        .from('conversations')
        .insert({})
        .select()
        .single();

    if (createError) {
        console.error('Error creating conversation:', createError);
        throw new Error('Failed to create conversation: ' + createError.message);
    }
    if (!newConvo) throw new Error('Failed to create conversation');

    // 3. Add participants
    const { error: inviteError } = await supabase
        .from('conversation_participants')
        .insert([
            { conversation_id: newConvo.id, user_id: user.id },
            { conversation_id: newConvo.id, user_id: targetUserId }
        ]);

    if (inviteError) {
        console.error('Error adding participants:', inviteError);
        throw new Error('Failed to add participants: ' + inviteError.message);
    }

    return newConvo.id;
}

export async function sendMessage(conversationId: string, content: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error("Unauthorized");

    await supabase.from('messages').insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content
    });

    revalidatePath(`/messages/${conversationId}`);
}
