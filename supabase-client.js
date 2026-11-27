// Supabase frontend client configuration.
// Only the publishable key belongs in browser code. Never place service_role
// or sb_secret_* keys in this file.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.119.2";

const SUPABASE_URL = "https://bkyqbbigfvfaobblxziu.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HIzGXC7XaboKJQzF8sztiQ_Qoh4B4Gr";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// Expose one shared client for plain HTML scripts and manual browser testing.
window.supabase = supabase;
