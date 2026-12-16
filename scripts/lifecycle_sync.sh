#!/bin/bash
CSV_FILE="hr_feed.csv"
GAM="$HOME/bin/gam7/gam"

tail -n +2 "$CSV_FILE" | while IFS=',' read -r EMAIL FIRST LAST OU GROUP STATUS; do
    STATUS=$(echo "$STATUS" | tr -d '\r')
    
    if [ "$STATUS" == "Active" ]; then
        echo "[ONBOARDING] Проверка и создание: $EMAIL"
        $GAM create user "$EMAIL" firstname "$FIRST" lastname "$LAST" password random changepassword on org "$OU" 2>/dev/null || echo "Пользователь $EMAIL уже существует"
        $GAM update group "$GROUP" add member user "$EMAIL" 2>/dev/null
    elif [ "$STATUS" == "Terminated" ]; then
        echo "[OFFBOARDING] Отзыв доступов и блокировка: $EMAIL"
        $GAM user "$EMAIL" deprovision
        $GAM user "$EMAIL" signout
        $GAM user "$EMAIL" delete groups
        $GAM update user "$EMAIL" suspended on password random org "/Offboarded"
    fi
done
