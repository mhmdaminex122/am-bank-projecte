@echo off
cd /d "%~dp0bank\bank-deposit"
if not exist artisan (
  echo artisan not found at %%~dp0bank\bank-deposit
  exit /b 1
)
php artisan serve --host=127.0.0.1 --port=8000
