import { getIndustryInsights } from "@/actions/dashboard";
import { getUserOnboardingStatus } from "@/actions/user";
import { redirect } from "next/navigation";
import DashboardView from "./_components/dashboard-view";

const IndustryInsightsPage = async () => {

    const { isOnboarded } = await getUserOnboardingStatus();

    if (!isOnboarded) {
        redirect("/onboarding");
    }

    const insights = await getIndustryInsights();
    // return <div>IndustryInsightsPage</div>

    return (
        <div className="relative py-12 px-4 md:px-10 min-h-screen">
             {/* Ambient Background Glows */}
             <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
             <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
            
            <div className="max-w-7xl mx-auto space-y-10">
                <DashboardView insights={insights} />
            </div>
        </div>
    );

}

export default IndustryInsightsPage;
