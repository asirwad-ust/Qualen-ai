"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Breadcrumb } from "@/components/Breadcrumb";
import { TestCaseCard } from "@/components/TestCaseCard";
import { toast } from "sonner";
import { ArrowLeft, Calendar, User, FileText, TestTube, CheckCircle, Clock, AlertCircle, ExternalLink, Trash2, Edit } from "lucide-react";

type Requirement = {
  id: string;
  title: string;
  status: "Processed" | "Pending" | "Error";
  createdAt: string;
  description?: string;
};

type TestCase = {
  id: string;
  requirement: string;
  type: "Positive" | "Negative" | "Boundary";
  status: "Draft" | "Ready" | "Pushed";
  alm?: string;
  steps?: string[];
};

export default function RequirementDetailPage() {
  const params = useParams();
  const router = useRouter();
  const requirementId = params.id as string;
  
  const [requirement, setRequirement] = useState<Requirement | null>(null);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [testCasesLoading, setTestCasesLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch requirement details
  useEffect(() => {
    const fetchRequirement = async () => {
      try {
        const response = await fetch(`/api/requirements?id=${requirementId}`);
        const data = await response.json();
        
        if (data.ok && data.requirement) {
          setRequirement(data.requirement);
        } else {
          setError(data.error || `Requirement ${requirementId} not found`);
        }
      } catch (error) {
        console.error('Failed to fetch requirement:', error);
        setError('Failed to fetch requirement details');
      } finally {
        setLoading(false);
      }
    };

    if (requirementId) {
      fetchRequirement();
    }
  }, [requirementId]);

  // Fetch associated test cases
  useEffect(() => {
    const fetchTestCases = async () => {
      try {
        const response = await fetch('/api/tests');
        const data = await response.json();
        
        if (data.ok && Array.isArray(data.tests)) {
          const associatedTests = data.tests.filter((test: TestCase) => test.requirement === requirementId);
          setTestCases(associatedTests);
        }
      } catch (error) {
        console.error('Failed to fetch test cases:', error);
      } finally {
        setTestCasesLoading(false);
      }
    };

    if (requirementId) {
      fetchTestCases();
    }
  }, [requirementId]);

  const handleGenerateTests = async () => {
    try {
      setTestCasesLoading(true);
      const response = await fetch('/api/generate-tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requirementIds: [requirementId],
          context: requirement?.title || `Requirement ${requirementId}`
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate test cases');
      }

      toast.success('Test cases generated successfully!');
      
      // Refresh test cases
      const testsResponse = await fetch('/api/tests');
      const testsData = await testsResponse.json();
      if (testsData.ok && Array.isArray(testsData.tests)) {
        const associatedTests = testsData.tests.filter((test: TestCase) => test.requirement === requirementId);
        setTestCases(associatedTests);
      }
    } catch (error: any) {
      toast.error(`Failed to generate test cases: ${error.message}`);
    } finally {
      setTestCasesLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Processed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "Pending":
        return <Clock className="h-4 w-4 text-amber-600" />;
      case "Error":
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Processed":
        return "bg-green-100 text-green-800";
      case "Pending":
        return "bg-amber-100 text-amber-800";
      case "Error":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-32 bg-muted rounded"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (error || !requirement) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" onClick={() => router.back()} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error || "Requirement not found"}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Breadcrumb Navigation */}
      <Breadcrumb 
        items={[
          { label: "Requirements", href: "/requirements" },
          { label: requirement.id }
        ]}
      />
      
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => router.back()} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <Button variant="ghost" asChild className="gap-2">
            <a href="/dashboard">
              Dashboard
            </a>
          </Button>
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{requirement.id}</h1>
          <p className="text-muted-foreground">Requirement Details & Test Cases</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Edit className="h-4 w-4" />
            Edit
          </Button>
          <Button variant="outline" size="sm" className="gap-2 text-destructive hover:text-destructive">
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Requirement Details */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Requirement Information
            </CardTitle>
            <div className="flex items-center gap-2">
              {getStatusIcon(requirement.status)}
              <Badge variant="secondary" className={getStatusColor(requirement.status)}>
                {requirement.status}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">{requirement.title}</h3>
            {requirement.description && (
              <p className="text-muted-foreground">{requirement.description}</p>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Created</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(requirement.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Created by</p>
                <p className="text-sm text-muted-foreground">System Admin</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <TestTube className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Test Cases</p>
                <p className="text-sm text-muted-foreground">{testCases.length} generated</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Test Cases Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TestTube className="h-5 w-5" />
              Associated Test Cases ({testCases.length})
            </CardTitle>
            <Button onClick={handleGenerateTests} disabled={testCasesLoading} className="gap-2">
              {testCasesLoading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Generating...
                </>
              ) : (
                <>
                  <TestTube className="h-4 w-4" />
                  Generate More Tests
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {testCasesLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 border rounded-lg animate-pulse">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-4 bg-muted rounded w-24"></div>
                    <div className="h-5 bg-muted rounded w-16"></div>
                  </div>
                  <div className="h-3 bg-muted rounded w-full mb-2"></div>
                  <div className="h-3 bg-muted rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : testCases.length === 0 ? (
            <div className="text-center py-8">
              <TestTube className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-medium mb-2">No test cases yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Generate test cases for this requirement to get started
              </p>
              <Button onClick={handleGenerateTests} className="gap-2">
                <TestTube className="h-4 w-4" />
                Generate Test Cases
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {testCases.map((testCase) => (
                <TestCaseCard key={testCase.id} testCase={testCase} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}