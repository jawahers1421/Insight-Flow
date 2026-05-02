import { Router, type IRouter } from "express";
import healthRouter from "./health";
import preferencesRouter from "./preferences";
import datasetsRouter from "./datasets";
import datasetRowsRouter from "./datasetRows";
import dashboardsRouter from "./dashboards";
import chartsRouter from "./charts";
import insightsRouter from "./insights";
import statsRouter from "./stats";
import analyzeRouter from "./analyze";
import dlDatasetsRouter from "./dlDatasets";
import dlAnalysisRouter from "./dlAnalysis";
import dlInsightsRouter from "./dlInsights";
import dlDashboardRouter from "./dlDashboard";
import dlReportsRouter from "./dlReports";
import dlStatsRouter from "./dlStats";
import datapathAIRouter from "./datapathAI";

const router: IRouter = Router();

router.use(healthRouter);
router.use(preferencesRouter);
router.use(datasetsRouter);
router.use(datasetRowsRouter);
router.use(dashboardsRouter);
router.use(chartsRouter);
router.use(insightsRouter);
router.use(statsRouter);
router.use(analyzeRouter);
router.use(dlDatasetsRouter);
router.use(dlAnalysisRouter);
router.use(dlInsightsRouter);
router.use(dlDashboardRouter);
router.use(dlReportsRouter);
router.use(dlStatsRouter);
router.use("/datapath", datapathAIRouter);

export default router;
