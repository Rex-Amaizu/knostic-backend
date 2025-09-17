import { Router } from "express";
import { DataController } from "../controllers/DataController";
import { requireSession } from "../middleware/session.middleware";

const router = Router();

router.get(
  "/:sessionId/strings",
  requireSession,
  DataController.getStrings.bind(DataController)
);
router.get(
  "/:sessionId/classifications",
  requireSession,
  DataController.getClassifications.bind(DataController)
);
router.put(
  "/:sessionId/save",
  requireSession,
  DataController.saveData.bind(DataController)
);
router.get(
  "/:sessionId/export/strings",
  requireSession,
  DataController.exportStrings.bind(DataController)
);
router.get(
  "/:sessionId/export/classifications",
  requireSession,
  DataController.exportClassifications.bind(DataController)
);

// Edit/delete Strings data endpoints
router.put(
  "/:sessionId/strings/:id",
  requireSession,
  DataController.updateString.bind(DataController)
);
router.post(
  "/:sessionId/strings",
  requireSession,
  DataController.addString.bind(DataController)
);
router.delete(
  "/:sessionId/strings/:id",
  requireSession,
  DataController.deleteString.bind(DataController)
);

// Edit/delete classification data endpoints
router.put(
  "/:sessionId/classifications/:id",
  requireSession,
  DataController.updateClassification.bind(DataController)
);
router.post(
  "/:sessionId/classifications",
  requireSession,
  DataController.addClassification.bind(DataController)
);
router.delete(
  "/:sessionId/classifications/:id",
  requireSession,
  DataController.deleteClassification.bind(DataController)
);

export default router;
