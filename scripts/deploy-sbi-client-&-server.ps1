# PowerShell script to automate React build, deploy, and execute a remote script
# Step 1: Build the React app
$reactAppPath = "C:\Users\inzam\OneDrive\Desktop\sbi\sbi-strategy"
Write-Output "Navigating to React app folder: $reactAppPath"
Set-Location $reactAppPath
Write-Output "Building the React app..."
npm run build
# Step 2: Move build files to the backend folder
$distPath = "$reactAppPath\dist"
$backendPath = "C:\Users\inzam\OneDrive\Desktop\sbi\sbi-strategy-backend\frontend"
Write-Output "Copying files from $distPath to backend folder: $backendPath"
# Remove old frontend files and copy new ones
if (Test-Path $backendPath) {
    Remove-Item "$backendPath\*" -Recurse -Force
}
Copy-Item "$distPath\*" $backendPath -Recurse
# Step 3: Commit and push the changes to the backend repository
Write-Output "Switching to 'dev' branch in backend repo and pushing changes..."
Set-Location "C:\Users\inzam\OneDrive\Desktop\sbi\sbi-strategy-backend"
# Fix "dubious ownership" error
git config --global --add safe.directory "C:/Users/inzam/OneDrive/Desktop/sbi/sbi-strategy-backend"
git checkout dev
git pull origin dev
git add .
git commit -m "Updated frontend app"
git push origin dev
# Step 4: Execute the deployment script on the remote server with stored credentials
$remoteComputer = "192.168.10.145"
$remoteScriptPath = "C:\Users\sbi\scripts\Deploy-SBI-Strategy-Builder.ps1"
$targetName = "sbi-remote"  # Name to store credentials in Credential Manager
# Function to check if credentials exist in Credential Manager
function Get-SavedCredentials {
    $output = cmdkey /list | Select-String -Pattern $targetName
    return $output -ne $null
}
# Function to save credentials to Credential Manager
function Save-Credentials {
    param (
        [string]$username,
        [string]$password
    )
    cmdkey /add:$targetName /user:$username /pass:$password
    Write-Output ":white_check_mark: Credentials saved in Windows Credential Manager."
}
# Check if credentials exist
if (-not (Get-SavedCredentials)) {
    Write-Host ":key: No saved credentials found. Please enter your username and password."
    # Prompt user for username
    $username = Read-Host "Enter username"
    # Prompt user for password securely
    $securePassword = Read-Host "Enter password" -AsSecureString
    # Convert SecureString password to plain text for storage
    $BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    $plainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
    # Save credentials in Windows Credential Manager
    Save-Credentials -username $username -password $plainPassword
} else {
    Write-Host ":white_check_mark: Using saved credentials from Windows Credential Manager."
    $savedCreds = cmdkey /list | Select-String -Pattern "Target: Domain:target=$targetName"
    if ($savedCreds) {
        $username = "sbi"
        Write-Output "Found saved credentials for $targetName. Username: $username"   
    } else {
        Write-Host "Error: No matching credentials found."
        exit
    }
    # Prompt for the password again because it cannot be retrieved from Credential Manager
    $securePassword = Read-Host "Enter password for $username" -AsSecureString
    # Convert SecureString password to plain text
    $BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    $plainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
}
# Retrieve stored credentials
$cred = New-Object System.Management.Automation.PSCredential ($username, (ConvertTo-SecureString -String $plainPassword -AsPlainText -Force))
# Convert password to a secure string
# $securePassword = ConvertTo-SecureString $remotePassword -AsPlainText -Force
# Create the credential object
# $cred = New-Object System.Management.Automation.PSCredential ($remoteUser, $securePassword)
Write-Output "Executing the deployment script on the remote server as '$($cred.UserName)'..."
Invoke-Command -ComputerName $remoteComputer -Credential $cred -ScriptBlock {
    powershell.exe -ExecutionPolicy Bypass -File "C:\Users\sbi\scripts\Deploy-SBI-Strategy-Builder.ps1"
}
Write-Output ":rocket: Deployment script executed successfully!"
# Step 5: Log the deployment details on the remote server
$userName = [System.Environment]::UserName
$logFilePath = "\\$remoteComputer\Users\sbi\logs\deployment-log.txt"
$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$logMessage = "$timestamp - $userName deployed the application."
Write-Output "Log message: $logMessage"
Write-Output "Writing deployment log to $logFilePath..."
Invoke-Command -ComputerName $remoteComputer -Credential $cred -ScriptBlock {
    param ($logMessage, $logFilePath)
    Add-Content -Path $logFilePath -Value $logMessage
} -ArgumentList $logMessage, $logFilePath
Write-Output "**************************************************"
Write-Output "Frontend build deployed, backend updated, and remote script executed successfully!"
Write-Output "**************************************************"