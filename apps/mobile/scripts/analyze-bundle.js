#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

class BundleAnalyzer {
  constructor() {
    this.stats = {
      totalSize: 0,
      files: [],
      largestFiles: [],
      fileTypes: {},
      recommendations: [],
    };
  }

  analyzeBundle(bundlePath) {
    try {
      if (!fs.existsSync(bundlePath)) {
        console.error(`Bundle file not found: ${bundlePath}`);
        return;
      }

      const stats = fs.statSync(bundlePath);
      this.stats.totalSize = stats.size;

      console.log('\n📦 Bundle Analysis Report');
      console.log('========================\n');

      console.log(`📊 Total Bundle Size: ${this.formatBytes(stats.size)}`);
      console.log(`📁 File Path: ${bundlePath}`);

      this.analyzeFileTypes(bundlePath);
      this.generateRecommendations();

      console.log('\n💡 Recommendations:');
      this.stats.recommendations.forEach((rec, index) => {
        console.log(`  ${index + 1}. ${rec}`);
      });

      console.log('\n✅ Analysis complete!\n');

      return this.stats;
    } catch (error) {
      console.error('Bundle analysis failed:', error.message);
    }
  }

  analyzeFileTypes(bundlePath) {
    const content = fs.readFileSync(bundlePath, 'utf8');

    // Basic analysis of bundle content
    const lines = content.split('\n');
    const totalLines = lines.length;

    console.log('\n📋 Bundle Composition:');
    console.log(`  • Total Lines: ${totalLines.toLocaleString()}`);

    // Estimate different content types (this is a simplified analysis)
    const jsLines = lines.filter(line => line.includes('function') || line.includes('const') || line.includes('let') || line.includes('var')).length;
    const importLines = lines.filter(line => line.includes('import') || line.includes('require')).length;
    const commentLines = lines.filter(line => line.trim().startsWith('//') || line.trim().startsWith('*')).length;

    console.log(`  • JavaScript Code: ~${jsLines.toLocaleString()} lines`);
    console.log(`  • Import Statements: ~${importLines.toLocaleString()} lines`);
    console.log(`  • Comments: ~${commentLines.toLocaleString()} lines`);

    // Check for common large dependencies
    this.checkForLargeDependencies(content);
  }

  checkForLargeDependencies(content) {
    const dependencies = [
      { name: 'react-native', pattern: /react-native/g },
      { name: 'react', pattern: /react/g },
      { name: 'lodash', pattern: /lodash/g },
      { name: 'moment', pattern: /moment/g },
      { name: 'axios', pattern: /axios/g },
    ];

    console.log('\n🔍 Dependency Analysis:');

    dependencies.forEach(dep => {
      const matches = content.match(dep.pattern);
      if (matches) {
        const occurrences = matches.length;
        console.log(`  • ${dep.name}: ${occurrences} references`);

        if (occurrences > 1000) {
          this.stats.recommendations.push(`${dep.name} has many references (${occurrences}). Consider tree shaking or dynamic imports.`);
        }
      }
    });
  }

  generateRecommendations() {
    const { totalSize } = this.stats;

    // Size-based recommendations
    if (totalSize > 50 * 1024 * 1024) { // 50MB
      this.stats.recommendations.push('Bundle size is very large (>50MB). Consider code splitting and dynamic imports.');
    } else if (totalSize > 20 * 1024 * 1024) { // 20MB
      this.stats.recommendations.push('Bundle size is large (>20MB). Consider optimizing dependencies and assets.');
    } else if (totalSize < 5 * 1024 * 1024) { // 5MB
      this.stats.recommendations.push('Bundle size is optimal (<5MB). Good job!');
    }

    // General recommendations
    this.stats.recommendations.push('Use React.lazy() for code splitting');
    this.stats.recommendations.push('Optimize images and use WebP format');
    this.stats.recommendations.push('Remove unused dependencies');
    this.stats.recommendations.push('Enable gzip compression for production');
    this.stats.recommendations.push('Consider using Flipper for performance monitoring');
  }

  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  const bundlePath = args[0] || './android-bundle.js';

  const analyzer = new BundleAnalyzer();
  analyzer.analyzeBundle(path.resolve(bundlePath));
}

module.exports = BundleAnalyzer;