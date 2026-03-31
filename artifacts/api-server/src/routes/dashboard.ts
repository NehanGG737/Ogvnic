import { Router, type IRouter } from "express";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/creator", requireAuth, async (req, res): Promise<void> => {
  res.json({
    totalPosts: 0,
    totalViews: 0,
    totalEarnings: 0,
    activeCampaigns: 0,
    recentActivity: [],
  });
});

router.get("/dashboard/brand", requireAuth, async (req, res): Promise<void> => {
  res.json({
    activeCampaigns: 0,
    totalCreators: 0,
    totalSpent: 0,
    totalViews: 0,
    recentActivity: [],
  });
});

export default router;
