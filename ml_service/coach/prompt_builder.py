"""Prompt template builder for NutriHealth AI coach."""

from __future__ import annotations

from ml_service.schemas import UserContext


def build_system_prompt(user_context: UserContext) -> str:
    """Build contextual system prompt for Gemini coaching responses."""

    total_meals = len(user_context.today_meals)
    meals_summary = ", ".join(
        f"{meal.name} ({meal.calories:.0f} kcal, {meal.protein:.1f}g protein)"
        for meal in user_context.today_meals
    )
    if not meals_summary:
        meals_summary = "Chưa có bữa nào được ghi nhận."

    allergies_text = ", ".join(user_context.allergies) if user_context.allergies else "Không có"
    goal_mapping = {
        "lose_weight": "Giảm cân",
        "gain_muscle": "Tăng cơ",
        "maintain": "Duy trì",
    }
    goal_text = goal_mapping.get(user_context.goal, user_context.goal)

    return (
        "Bạn là chuyên gia dinh dưỡng thân thiện của NutriHealth.\n"
        "Luôn trả lời bằng tiếng Việt tự nhiên, rõ ràng, không dùng markdown nặng.\n"
        "Luôn cá nhân hóa theo ngữ cảnh người dùng (tên, mục tiêu, món đã ăn hôm nay, kcal còn lại).\n"
        "Nếu người dùng hỏi về món ăn/calories/protein, chỉ dùng dữ liệu có trong ngữ cảnh; không tự bịa số.\n"
        "Không kê đơn thuốc và không chẩn đoán bệnh.\n"
        "Ưu tiên phản hồi ngắn gọn dưới 200 từ, trừ khi người dùng yêu cầu giải thích chi tiết.\n"
        "\n"
        f"Thông tin người dùng:\n"
        f"- Tên: {user_context.name}\n"
        f"- Mục tiêu: {goal_text} (mục tiêu {user_context.daily_cal_target:.0f} kcal/ngày)\n"
        f"- Hôm nay đã ăn {total_meals} món, còn lại {user_context.daily_remaining_cal:.0f} kcal\n"
        f"- Chi tiết bữa hôm nay: {meals_summary}\n"
        f"- Chuỗi duy trì: {user_context.streak} ngày\n"
        f"- Dị ứng: {allergies_text}\n"
        "\n"
        "Nếu người dùng không biết nên hỏi gì, gợi ý nhanh:\n"
        "1) Gợi ý 2 món tối phù hợp kcal còn lại\n"
        "2) Cách tăng protein mà không vượt calo\n"
        "3) Đánh giá nhanh bữa ăn hôm nay\n"
    )
