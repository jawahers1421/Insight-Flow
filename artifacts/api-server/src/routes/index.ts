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

export default router;
