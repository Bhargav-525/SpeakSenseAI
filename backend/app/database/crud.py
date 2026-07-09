import logging
from typing import List, Optional
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.models.evaluation import EvaluationModel

logger = logging.getLogger(__name__)

async def get_evaluations(db: AsyncSession) -> List[EvaluationModel]:
    """
    Fetches all historical speech evaluations.
    """
    logger.info("Fetching all evaluations from database history.")
    query = select(EvaluationModel).order_by(EvaluationModel.created_at.desc())
    result = await db.execute(query)
    return list(result.scalars().all())

async def get_evaluation_by_id(db: AsyncSession, eval_id: str) -> Optional[EvaluationModel]:
    """
    Retrieves a single evaluation record by its custom unique ID.
    """
    logger.info(f"Retrieves evaluation record by ID: {eval_id}")
    query = select(EvaluationModel).where(EvaluationModel.id == eval_id)
    result = await db.execute(query)
    return result.scalars().first()

async def create_evaluation(db: AsyncSession, evaluation: EvaluationModel) -> EvaluationModel:
    """
    Inserts a newly completed speech evaluation record.
    """
    logger.info(f"Creating evaluation entry with id: {evaluation.id}")
    db.add(evaluation)
    await db.flush() # flush to generate defaults
    return evaluation

async def delete_evaluation(db: AsyncSession, eval_id: str) -> bool:
    """
    Removes an evaluation entry by its unique ID. Returns True if deleted, False if not found.
    """
    logger.info(f"Deleting evaluation entry from history, ID: {eval_id}")
    db_item = await get_evaluation_by_id(db, eval_id)
    if db_item:
        await db.delete(db_item)
        return True
    return False
