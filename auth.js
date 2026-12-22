
const SUPABASE_URL = "https://nydcbourltwjfoaljhsv.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_U03kApE3h1y0jd2BxvoWlw_xGhL__6y";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

async function checkAuth() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Auth connection error:", error);
        return;
    }

    console.log("Supabase connected.");
    console.log("Current session:", data.session);
}

checkAuth();
