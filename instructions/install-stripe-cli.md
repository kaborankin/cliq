# Installing Stripe CLI on Windows

## Using Chocolatey (Recommended)

1. First, install Chocolatey if you don't have it already:
   - Open PowerShell as Administrator
   - Run this command:
   ```
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   ```

2. Install Stripe CLI using Chocolatey:
   ```
   choco install stripe-cli
   ```

3. Verify the installation:
   ```
   stripe --version
   ```

## Direct Download

If you don't want to use Chocolatey, you can download the executable directly:

1. Visit: https://github.com/stripe/stripe-cli/releases/latest
2. Download the Windows executable (stripe_X.X.X_windows_x86_64.zip)
3. Extract the ZIP file
4. Add the location to your PATH environment variable
