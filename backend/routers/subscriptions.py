from fastapi import APIRouter, Depends, HTTPException

from database import fetch_all, fetch_one
from models.schemas import SubscriptionPurchase
from security import get_current_user


router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])


@router.get("/plans")
def list_plans():
    return fetch_all(
        """
        SELECT plan_id, plan_name, price, max_resolution, max_screens, valid_from, valid_to
          FROM subscription_plans
         WHERE valid_to IS NULL OR valid_to >= CURRENT_DATE
         ORDER BY price
        """
    )


@router.get("/me")
def my_subscription(user: dict = Depends(get_current_user)):
    return fetch_one(
        """
        SELECT * FROM v_active_subscriptions
         WHERE user_id = %s
         ORDER BY end_date DESC NULLS LAST
         LIMIT 1
        """,
        (user["user_id"],),
    )


@router.get("/transactions")
def my_transactions(user: dict = Depends(get_current_user)):
    return fetch_all(
        """
        SELECT t.transaction_id, t.user_id, t.plan_id, t.amount,
               t.transaction_date, t.status,
               sp.plan_name
          FROM transactions t
          LEFT JOIN subscription_plans sp ON t.plan_id = sp.plan_id
         WHERE t.user_id = %s
         ORDER BY t.transaction_date DESC
        """,
        (user["user_id"],),
    )


@router.post("/purchase", status_code=201)
def purchase(payload: SubscriptionPurchase, user: dict = Depends(get_current_user)):
    try:
        result = fetch_one(
            "SELECT process_payment(%s, %s, %s) AS transaction_id",
            (user["user_id"], payload.plan_id, payload.amount),
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"transaction_id": result["transaction_id"] if result else None}
