@echo off
echo ==========================================
echo TrackSafe YOLOv8 AI Microservice Setup
echo ==========================================
echo.
echo Make sure you have installed Python 3.11/3.12 and checked "Add to PATH" during installation.
echo.

python --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python is not installed or not in your PATH. 
    echo Please install Python from https://www.python.org/downloads/
    pause
    exit /b
)

echo [1/3] Creating Python virtual environment...
python -m venv venv

echo [2/3] Activating virtual environment and installing dependencies...
call venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt

echo.
echo [2.5/3] Downloading default AI models for testing...
python -c "from ultralytics import YOLO; import shutil; print('Downloading yolov8n...'); YOLO('yolov8n.pt'); shutil.copy('yolov8n.pt', 'relevance.pt'); shutil.copy('yolov8n.pt', 'defect.pt'); print('Models ready!')"

echo.
echo [3/3] Setup complete! 
echo To run the AI service, you can now double-click "run_ai.bat".
pause
