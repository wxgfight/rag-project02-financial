# PowerShell script to install requirements with Python 3.13 compatibility
$env:PYO3_USE_ABI3_FORWARD_COMPATIBILITY = "1"
Write-Host "Setting PYO3_USE_ABI3_FORWARD_COMPATIBILITY=1 for Python 3.13 compatibility"
Write-Host "Installing requirements from requirements_win_py313.txt..."

pip install -r requirements_win_py313.txt

Write-Host "Installation completed!" 