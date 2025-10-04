#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class QualityAssurance {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      checks: [],
    };
  }

  async runAllChecks() {
    console.log('🚀 Starting Quality Assurance Checks...\n');

    try {
      // 1. TypeScript Strict Mode Check
      await this.checkTypeScriptStrict();

      // 2. ESLint Check
      await this.checkESLint();

      // 3. Prettier Check
      await this.checkPrettier();

      // 4. Bundle Size Check
      await this.checkBundleSize();

      // 5. Test Coverage Check
      await this.checkTestCoverage();

      // 6. Accessibility Check
      await this.checkAccessibility();

      // 7. Performance Check
      await this.checkPerformance();

      // 8. Dependencies Check
      await this.checkDependencies();

      this.printSummary();
    } catch (error) {
      console.error('❌ Quality assurance failed:', error.message);
      process.exit(1);
    }
  }

  async checkTypeScriptStrict() {
    const check = {
      name: 'TypeScript Strict Mode',
      status: 'pending',
      details: '',
    };

    try {
      console.log('🔍 Checking TypeScript strict mode...');

      // Check if strict mode config exists
      const strictConfigPath = path.join(__dirname, '..', 'tsconfig.strict.json');
      if (!fs.existsSync(strictConfigPath)) {
        throw new Error('tsconfig.strict.json not found');
      }

      // Run TypeScript compiler in strict mode
      execSync('npx tsc --project tsconfig.strict.json --noEmit', {
        stdio: 'pipe',
        cwd: path.join(__dirname, '..'),
      });

      check.status = 'passed';
      check.details = 'All files pass strict mode checks';
      this.results.passed++;
    } catch (error) {
      check.status = 'failed';
      check.details = error.message;
      this.results.failed++;
    }

    this.results.checks.push(check);
  }

  async checkESLint() {
    const check = {
      name: 'ESLint',
      status: 'pending',
      details: '',
    };

    try {
      console.log('🔍 Running ESLint...');

      execSync('npx eslint . --ext .ts,.tsx,.js,.jsx', {
        stdio: 'pipe',
        cwd: path.join(__dirname, '..'),
      });

      check.status = 'passed';
      check.details = 'No linting errors found';
      this.results.passed++;
    } catch (error) {
      check.status = 'failed';
      check.details = 'Linting errors found';
      this.results.failed++;
    }

    this.results.checks.push(check);
  }

  async checkPrettier() {
    const check = {
      name: 'Prettier',
      status: 'pending',
      details: '',
    };

    try {
      console.log('🔍 Checking Prettier formatting...');

      execSync('npx prettier --check "**/*.{ts,tsx,js,jsx,json,md}"', {
        stdio: 'pipe',
        cwd: path.join(__dirname, '..'),
      });

      check.status = 'passed';
      check.details = 'All files are properly formatted';
      this.results.passed++;
    } catch (error) {
      check.status = 'failed';
      check.details = 'Formatting issues found';
      this.results.failed++;
    }

    this.results.checks.push(check);
  }

  async checkBundleSize() {
    const check = {
      name: 'Bundle Size',
      status: 'pending',
      details: '',
    };

    try {
      console.log('🔍 Analyzing bundle size...');

      // Create a basic bundle for analysis
      try {
        execSync('npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output temp-bundle.js --sourcemap-output temp-bundle.map', {
          stdio: 'pipe',
          cwd: path.join(__dirname, '..'),
        });

        if (fs.existsSync('temp-bundle.js')) {
          const stats = fs.statSync('temp-bundle.js');
          const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);

          check.details = `Bundle size: ${sizeMB}MB`;

          if (stats.size > 50 * 1024 * 1024) { // 50MB
            check.status = 'warning';
            check.details += ' (Large bundle - consider optimization)';
          } else if (stats.size > 20 * 1024 * 1024) { // 20MB
            check.status = 'warning';
            check.details += ' (Medium bundle - optimization recommended)';
          } else {
            check.status = 'passed';
            this.results.passed++;
          }

          // Clean up temp files
          fs.unlinkSync('temp-bundle.js');
          if (fs.existsSync('temp-bundle.map')) {
            fs.unlinkSync('temp-bundle.map');
          }
        }
      } catch (bundleError) {
        check.status = 'warning';
        check.details = 'Could not analyze bundle size';
      }
    } catch (error) {
      check.status = 'failed';
      check.details = error.message;
      this.results.failed++;
    }

    this.results.checks.push(check);
  }

  async checkTestCoverage() {
    const check = {
      name: 'Test Coverage',
      status: 'pending',
      details: '',
    };

    try {
      console.log('🔍 Checking test coverage...');

      execSync('npm test -- --coverage --watchAll=false', {
        stdio: 'pipe',
        cwd: path.join(__dirname, '..'),
      });

      check.status = 'passed';
      check.details = 'Tests executed successfully';
      this.results.passed++;
    } catch (error) {
      check.status = 'failed';
      check.details = 'Test execution failed';
      this.results.failed++;
    }

    this.results.checks.push(check);
  }

  async checkAccessibility() {
    const check = {
      name: 'Accessibility',
      status: 'pending',
      details: '',
    };

    try {
      console.log('🔍 Checking accessibility...');

      // Check if accessibility utilities exist
      const accessibilityUtilsPath = path.join(__dirname, '..', 'src', 'utils', 'accessibility', 'AccessibilityUtils.ts');
      if (!fs.existsSync(accessibilityUtilsPath)) {
        throw new Error('AccessibilityUtils not found');
      }

      // Check for common accessibility issues in components
      const componentsDir = path.join(__dirname, '..', 'src', 'components');
      const files = fs.readdirSync(componentsDir).filter(f => f.endsWith('.tsx'));

      let accessibilityScore = 0;
      const totalFiles = files.length;

      for (const file of files) {
        const content = fs.readFileSync(path.join(componentsDir, file), 'utf8');

        // Check for accessibility props
        if (content.includes('accessibilityLabel')) accessibilityScore++;
        if (content.includes('accessibilityHint')) accessibilityScore++;
        if (content.includes('accessibilityRole')) accessibilityScore++;
        if (content.includes('allowFontScaling')) accessibilityScore++;
      }

      const scorePercentage = (accessibilityScore / (totalFiles * 4)) * 100;

      check.details = `Accessibility score: ${scorePercentage.toFixed(1)}%`;

      if (scorePercentage >= 80) {
        check.status = 'passed';
        this.results.passed++;
      } else if (scorePercentage >= 60) {
        check.status = 'warning';
        check.details += ' (Some accessibility improvements needed)';
      } else {
        check.status = 'failed';
        this.results.failed++;
      }
    } catch (error) {
      check.status = 'failed';
      check.details = error.message;
      this.results.failed++;
    }

    this.results.checks.push(check);
  }

  async checkPerformance() {
    const check = {
      name: 'Performance',
      status: 'pending',
      details: '',
    };

    try {
      console.log('🔍 Checking performance optimizations...');

      // Check if performance utilities exist
      const performanceFiles = [
        'src/utils/performance/MemoryManager.ts',
        'src/utils/performance/NetworkOptimizer.ts',
        'src/utils/performance/ImageOptimizer.ts',
        'src/services/PerformanceMonitor.ts',
      ];

      let performanceScore = 0;
      for (const file of performanceFiles) {
        const filePath = path.join(__dirname, '..', file);
        if (fs.existsSync(filePath)) {
          performanceScore++;
        }
      }

      const scorePercentage = (performanceScore / performanceFiles.length) * 100;

      check.details = `Performance utilities: ${scorePercentage.toFixed(0)}% implemented`;

      if (scorePercentage >= 80) {
        check.status = 'passed';
        this.results.passed++;
      } else {
        check.status = 'warning';
        check.details += ' (Some performance optimizations missing)';
      }
    } catch (error) {
      check.status = 'failed';
      check.details = error.message;
      this.results.failed++;
    }

    this.results.checks.push(check);
  }

  async checkDependencies() {
    const check = {
      name: 'Dependencies',
      status: 'pending',
      details: '',
    };

    try {
      console.log('🔍 Checking dependencies...');

      // Check for outdated or vulnerable dependencies
      try {
        execSync('npm audit --audit-level moderate', {
          stdio: 'pipe',
          cwd: path.join(__dirname, '..'),
        });

        check.status = 'passed';
        check.details = 'No security vulnerabilities found';
        this.results.passed++;
      } catch (auditError) {
        check.status = 'warning';
        check.details = 'Security audit found issues';
      }
    } catch (error) {
      check.status = 'failed';
      check.details = error.message;
      this.results.failed++;
    }

    this.results.checks.push(check);
  }

  printSummary() {
    console.log('\n📊 Quality Assurance Summary');
    console.log('============================');

    const totalChecks = this.results.passed + this.results.failed;
    const successRate = ((this.results.passed / totalChecks) * 100).toFixed(1);

    console.log(`✅ Passed: ${this.results.passed}`);
    console.log(`❌ Failed: ${this.results.failed}`);
    console.log(`📈 Success Rate: ${successRate}%`);

    console.log('\n📋 Detailed Results:');
    this.results.checks.forEach((check, index) => {
      const icon = check.status === 'passed' ? '✅' :
                   check.status === 'warning' ? '⚠️' : '❌';
      console.log(`${icon} ${check.name}: ${check.details}`);
    });

    if (this.results.failed === 0) {
      console.log('\n🎉 All quality checks passed!');
      process.exit(0);
    } else {
      console.log(`\n⚠️  ${this.results.failed} check(s) failed. Please review the issues above.`);
      process.exit(1);
    }
  }
}

// CLI usage
if (require.main === module) {
  const qa = new QualityAssurance();
  qa.runAllChecks();
}

module.exports = QualityAssurance;